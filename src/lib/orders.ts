import type { SupabaseClient } from "@supabase/supabase-js";

// Signed-copy orders: format detection and recording for the PayPal webhook
// and the PayPal IPN listener, shared with /admin. No "@/" imports here so scripts/test-orders.mjs can
// load this file directly with Node.

// Must match the orders/inventory check constraints
// (supabase/migrations/20261102000000_orders_safety_three_formats.sql).
export const FORMATS = [
  "paperback",
  "hardcover_laminate",
  "hardcover_sleeve",
] as const;

export type BookFormat = (typeof FORMATS)[number];

// The exact option names on the /book PayPal button (seen 2026-10-15).
export const FORMAT_LABELS: Record<BookFormat, string> = {
  paperback: "Paperback",
  hardcover_laminate: "Hardcover Case Laminate",
  hardcover_sleeve: "Hardcover w/Paper Sleeve",
};

export function isBookFormat(value: unknown): value is BookFormat {
  return FORMATS.includes(value as BookFormat);
}

export type PayPalItem = {
  name?: string;
  description?: string;
  sku?: string;
  quantity?: string;
};

export type PayPalAddress = Record<string, string>;

export type PayPalOrder = {
  id: string;
  payer?: {
    name?: { given_name?: string; surname?: string };
    email_address?: string;
  };
  purchase_units?: Array<{
    description?: string;
    amount?: { value?: string; currency_code?: string };
    items?: PayPalItem[];
    shipping?: {
      name?: { full_name?: string };
      address?: PayPalAddress;
    };
  }>;
};

// Lowercase, collapse whitespace, and drop spaces around "/" so
// "Hardcover w/ Paper Sleeve" still matches "Hardcover w/Paper Sleeve".
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\s*\/\s*/g, "/")
    .trim();
}

function formatsMentioned(text: string): BookFormat[] {
  const haystack = normalize(text);
  return FORMATS.filter((format) =>
    haystack.includes(normalize(FORMAT_LABELS[format])),
  );
}

// Works out which edition was bought from whatever text PayPal sent (item
// name, description, SKU, then the purchase unit's description). A field
// that names exactly one format counts as a vote; a field naming several
// (e.g. a product title listing every option) is ignored. Returns null --
// "unconfirmed", flagged in /admin -- unless the votes agree on one format.
// A bare "Hardcover" is deliberately not enough: there are two hardcovers.
export function parseFormat(texts: Array<string | undefined>): BookFormat | null {
  const votes = new Set<BookFormat>();
  for (const text of texts) {
    if (!text) continue;
    const found = formatsMentioned(text);
    if (found.length === 1) votes.add(found[0]);
  }
  return votes.size === 1 ? [...votes][0] : null;
}

// What PayPal sent, kept verbatim on the order row so Kyler can see it.
export function describeRawItem(order: PayPalOrder): string | null {
  const unit = order.purchase_units?.[0];
  const parts: string[] = [];
  (unit?.items ?? []).forEach((item, i) => {
    const fields = [
      item.name && `name: ${item.name}`,
      item.description && `description: ${item.description}`,
      item.sku && `sku: ${item.sku}`,
      item.quantity && `qty: ${item.quantity}`,
    ].filter(Boolean);
    parts.push(`item ${i + 1}: ${fields.join(" | ") || "(empty)"}`);
  });
  if (unit?.description) parts.push(`purchase description: ${unit.description}`);
  return parts.length ? parts.join("\n") : null;
}

export function formatAddress(address: PayPalAddress | null | undefined): string {
  if (!address) return "";
  const cityLine = [
    address.admin_area_2,
    [address.admin_area_1, address.postal_code].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  return [
    address.address_line_1,
    address.address_line_2,
    cityLine,
    address.country_code,
  ]
    .filter(Boolean)
    .join("\n");
}

export type NewOrderRow = {
  // Orders API id for webhook orders; "ipn-<txn_id>" for IPN orders;
  // "capture-<capture id>" for a webhook capture with no order id.
  paypal_order_id: string;
  // PayPal capture / transaction id (IPN txn_id = webhook capture
  // resource.id). Unique, so a sale arriving by both paths records once.
  paypal_capture_id: string | null;
  format: BookFormat | null;
  quantity: number;
  buyer_name: string | null;
  buyer_email: string | null;
  shipping_address: PayPalAddress | null;
  amount: string | null;
  currency: string;
  status: string;
  raw_item: string | null;
};

export function buildOrderRow(
  orderId: string,
  order: PayPalOrder,
  captureId: string | null = null,
): NewOrderRow {
  const unit = order.purchase_units?.[0];
  const items = unit?.items ?? [];
  const item = items[0];

  // A hosted button sells one option per checkout. More than one line item
  // is unexpected, so flag it rather than guess which one to count.
  const format =
    items.length > 1
      ? null
      : parseFormat([item?.name, item?.description, item?.sku, unit?.description]);

  const givenName = order.payer?.name?.given_name;
  const surname = order.payer?.name?.surname;

  return {
    paypal_order_id: orderId,
    paypal_capture_id: captureId,
    format,
    quantity: Number(item?.quantity ?? 1) || 1,
    buyer_name:
      givenName && surname
        ? `${givenName} ${surname}`
        : (unit?.shipping?.name?.full_name ?? null),
    buyer_email: order.payer?.email_address ?? null,
    shipping_address: unit?.shipping?.address ?? null,
    amount: unit?.amount?.value ?? null,
    currency: unit?.amount?.currency_code ?? "USD",
    status: "completed",
    raw_item: describeRawItem(order),
  };
}

export type RecordOrderResult =
  | { status: "duplicate" }
  | {
      status: "recorded";
      orderDbId: number;
      row: NewOrderRow;
      // On-hand count after this order, or null if inventory wasn't applied
      // (format unconfirmed, or the decrement errored).
      onHand: number | null;
    };

// Records a completed PayPal order fetched by the webhook. captureId is the
// capture event's resource.id, so the same sale arriving by IPN is ignored.
export async function recordOrder(
  supabase: SupabaseClient,
  orderId: string,
  order: PayPalOrder,
  captureId: string | null = null,
): Promise<RecordOrderResult> {
  return recordOrderRow(supabase, buildOrderRow(orderId, order, captureId));
}

// Postgres unique_violation.
const UNIQUE_VIOLATION = "23505";

// Inserts an order row (from the webhook or IPN). Always inserts the order,
// even when the format is unconfirmed. Inventory is applied only for a known
// format, and only on the first insert: a retry, or the same sale arriving
// by the other path, hits the unique paypal_order_id or paypal_capture_id
// and returns "duplicate" without touching inventory.
//
// A plain insert rather than upsert(ignoreDuplicates): PostgREST's
// ignore-duplicates only covers the one on_conflict column, and a conflict
// on the other unique key would still error. Treating unique_violation on
// either key as "already recorded" is the same ON CONFLICT DO NOTHING
// across both keys. apply_order_inventory is itself exactly-once per order
// and never clamps below zero.
// Throws only if the insert fails for another reason, so the caller can
// return a 5xx and let PayPal retry.
export async function recordOrderRow(
  supabase: SupabaseClient,
  row: NewOrderRow,
): Promise<RecordOrderResult> {
  const orderId = row.paypal_order_id;

  const { data: inserted, error: insertError } = await supabase
    .from("orders")
    .insert(row)
    .select("id");

  if (insertError) {
    if (insertError.code === UNIQUE_VIOLATION) {
      console.log(
        `PayPal: order ${orderId} (capture ${row.paypal_capture_id ?? "none"}) already recorded, ignoring duplicate`,
      );
      return { status: "duplicate" };
    }
    throw new Error(`order insert failed: ${insertError.message}`);
  }

  if (!inserted || inserted.length === 0) {
    throw new Error("order insert failed: no row returned");
  }

  const orderDbId = inserted[0].id as number;

  if (!row.format) {
    console.warn(
      `PayPal: order ${orderId} recorded with UNCONFIRMED format (no inventory change). PayPal sent: ${row.raw_item ?? "(nothing)"}`,
    );
    return { status: "recorded", orderDbId, row, onHand: null };
  }

  const { data: onHand, error: applyError } = await supabase.rpc(
    "apply_order_inventory",
    { p_order_id: orderDbId },
  );

  if (applyError) {
    console.error(
      `PayPal: order ${orderId} recorded but inventory update failed`,
      applyError,
    );
    return { status: "recorded", orderDbId, row, onHand: null };
  }

  if (typeof onHand === "number" && onHand < 0) {
    console.warn(
      `PayPal: order ${orderId} oversold ${row.format}: on hand is now ${onHand}`,
    );
  }

  return {
    status: "recorded",
    orderDbId,
    row,
    onHand: typeof onHand === "number" ? onHand : null,
  };
}

// ---------------------------------------------------------------------------
// Webhook capture with no order id
// ---------------------------------------------------------------------------

export const DETAILS_MISSING_NOTE = "details missing, check PayPal";

export type PayPalCapture = {
  id?: string;
  amount?: { value?: string; currency_code?: string };
  create_time?: string;
  custom_id?: string;
  invoice_id?: string;
  payer?: {
    name?: { given_name?: string; surname?: string };
    email_address?: string;
  };
};

// A PAYMENT.CAPTURE.COMPLETED event without supplementary_data's order id:
// the money arrived but there's no order to fetch. Recorded anyway from the
// capture itself, with format null (flagged), so a paid sale is never lost.
export function buildOrderRowFromCapture(capture: PayPalCapture): NewOrderRow {
  const captureId = capture.id ?? null;
  const givenName = capture.payer?.name?.given_name;
  const surname = capture.payer?.name?.surname;
  const raw = [
    `${DETAILS_MISSING_NOTE}: webhook capture had no order id`,
    `capture: ${captureId ?? "(no id)"}`,
    capture.create_time && `time: ${capture.create_time}`,
    capture.custom_id && `custom_id: ${capture.custom_id}`,
    capture.invoice_id && `invoice_id: ${capture.invoice_id}`,
  ].filter(Boolean);

  return {
    paypal_order_id: `capture-${captureId ?? `unknown-${Date.now()}`}`,
    paypal_capture_id: captureId,
    format: null,
    quantity: 1,
    buyer_name:
      [givenName, surname].filter(Boolean).join(" ") || null,
    buyer_email: capture.payer?.email_address ?? null,
    shipping_address: null,
    amount: capture.amount?.value ?? null,
    currency: capture.amount?.currency_code ?? "USD",
    status: "completed",
    raw_item: raw.join("\n"),
  };
}

// ---------------------------------------------------------------------------
// IPN (hosted button sales)
// ---------------------------------------------------------------------------

// Sale txn_types. Everything else (subscriptions, refunds' adjustments,
// disputes...) is acknowledged and ignored by the IPN route.
export const IPN_SALE_TXN_TYPES = [
  "web_accept",
  "cart",
  "express_checkout",
  "merch_pmt",
] as const;

export type IpnParams = Record<string, string>;

export function isIpnSale(params: IpnParams): boolean {
  return (
    params.payment_status === "Completed" &&
    (IPN_SALE_TXN_TYPES as readonly string[]).includes(params.txn_type ?? "")
  );
}

// option_name1 / option_selection1 (web_accept) and option_name1_1 /
// option_selection1_1 (cart), in the order PayPal sent them.
function ipnOptionKeys(params: IpnParams, prefix: string): string[] {
  return Object.keys(params).filter((k) =>
    new RegExp(`^${prefix}\\d+(_\\d+)?$`).test(k),
  );
}

// Maps a verified IPN sale to an order row. Format detection runs over the
// item name, every option selection, the item number and custom; anything
// unrecognized records with format null (flagged), exactly like the
// webhook. Never guesses.
export function buildOrderRowFromIpn(params: IpnParams): NewOrderRow {
  const txnId = params.txn_id;
  // A cart IPN numbers its fields (item_name1, quantity1...). More than one
  // cart item is unexpected for a single-option button, so flag it.
  const cartItems = Number(params.num_cart_items ?? 0) || 0;
  const itemName = params.item_name ?? params.item_name1;
  const itemNumber = params.item_number ?? params.item_number1;
  const quantity = params.quantity ?? params.quantity1;

  const optionNames = ipnOptionKeys(params, "option_name");
  const optionSelections = ipnOptionKeys(params, "option_selection");

  const raw: string[] = [];
  if (params.item_name !== undefined) raw.push(`item_name: ${params.item_name}`);
  if (params.item_number !== undefined) raw.push(`item_number: ${params.item_number}`);
  for (let i = 1; i <= cartItems; i++) {
    if (params[`item_name${i}`] !== undefined) raw.push(`item_name${i}: ${params[`item_name${i}`]}`);
    if (params[`item_number${i}`] !== undefined) raw.push(`item_number${i}: ${params[`item_number${i}`]}`);
  }
  for (const nameKey of optionNames) {
    const selKey = nameKey.replace("option_name", "option_selection");
    raw.push(`${nameKey}: ${params[nameKey]} | ${selKey}: ${params[selKey] ?? ""}`);
  }
  for (const selKey of optionSelections) {
    const nameKey = selKey.replace("option_selection", "option_name");
    if (params[nameKey] === undefined) raw.push(`${selKey}: ${params[selKey]}`);
  }
  if (params.custom !== undefined) raw.push(`custom: ${params.custom}`);

  const format =
    cartItems > 1
      ? null
      : parseFormat([
          itemName,
          ...optionSelections.map((k) => params[k]),
          itemNumber,
          params.custom,
        ]);

  // address_street holds both street lines, separated by a line break.
  const lines = (params.address_street ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasAddress = Boolean(
    params.address_street || params.address_city || params.address_zip,
  );
  const shipping: PayPalAddress | null = hasAddress
    ? Object.fromEntries(
        Object.entries({
          address_line_1: lines[0],
          address_line_2: lines.slice(1).join(", ") || undefined,
          admin_area_2: params.address_city,
          admin_area_1: params.address_state,
          postal_code: params.address_zip,
          country_code: params.address_country_code,
        }).filter(([, v]) => v),
      ) as PayPalAddress
    : null;

  const payerName = [params.first_name, params.last_name]
    .filter(Boolean)
    .join(" ");

  return {
    paypal_order_id: `ipn-${txnId}`,
    paypal_capture_id: txnId ?? null,
    format,
    quantity: Number(quantity ?? 1) || 1,
    buyer_name: payerName || params.address_name || null,
    buyer_email: params.payer_email ?? null,
    shipping_address: shipping,
    amount: params.mc_gross ?? null,
    currency: params.mc_currency ?? "USD",
    status: "completed",
    raw_item: raw.length ? raw.join("\n") : null,
  };
}

// ---------------------------------------------------------------------------
// New-order email to Kyler
// ---------------------------------------------------------------------------

const ORDER_EMAIL_TO = "kyler@wakefieldwrites.com";
const ORDER_EMAIL_FROM = "Wakefield Writes Orders <orders@wakefieldwrites.com>";
const ADMIN_ORDERS_URL = "https://wakefieldwrites.com/admin/orders";

export function buildNewOrderEmail(
  row: NewOrderRow,
  onHand: number | null,
): { subject: string; text: string } {
  const formatLabel = row.format ? FORMAT_LABELS[row.format] : "UNCONFIRMED";
  const amount = row.amount ? `${row.amount} ${row.currency}` : "unknown";
  const address = formatAddress(row.shipping_address) || "(none sent)";

  const lines = [
    `Buyer: ${row.buyer_name ?? "unknown"}${row.buyer_email ? ` <${row.buyer_email}>` : ""}`,
    `Format: ${formatLabel}`,
    `Quantity: ${row.quantity}`,
    `Amount: ${amount}`,
    "",
    "Ship to:",
    address,
    "",
  ];

  if (!row.format) {
    lines.push(
      "FORMAT UNCONFIRMED: the site couldn't tell which edition this is, so inventory was not changed. Set it in admin.",
      `PayPal sent: ${row.raw_item ?? "(nothing)"}`,
      "",
    );
  } else if (onHand !== null && onHand < 0) {
    lines.push(
      `OVERSOLD: ${formatLabel} on hand is now ${onHand}.`,
      "",
    );
  }

  lines.push(`PayPal order: ${row.paypal_order_id}`, ADMIN_ORDERS_URL);

  return {
    subject: `New signed-copy order: ${formatLabel} x${row.quantity}${row.buyer_name ? ` (${row.buyer_name})` : ""}`,
    text: lines.join("\n"),
  };
}

// Never throws. A failed email must not change what the webhook tells
// PayPal, so every failure is logged and swallowed.
export async function sendNewOrderEmail(
  row: NewOrderRow,
  onHand: number | null,
): Promise<"sent" | "skipped" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(
      `PayPal webhook: RESEND_API_KEY not set, skipping new-order email for ${row.paypal_order_id}`,
    );
    return "skipped";
  }

  try {
    const { subject, text } = buildNewOrderEmail(row, onHand);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: ORDER_EMAIL_FROM,
        to: [ORDER_EMAIL_TO],
        reply_to: row.buyer_email ?? undefined,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(
        `PayPal webhook: new-order email failed (${res.status}) for ${row.paypal_order_id}`,
        await res.text().catch(() => ""),
      );
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error(
      `PayPal webhook: new-order email errored for ${row.paypal_order_id}`,
      err,
    );
    return "failed";
  }
}
