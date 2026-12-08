import type { SupabaseClient } from "@supabase/supabase-js";
import type { IpnParams, NewOrderRow, RecordOrderResult } from "./orders";

// PayPal IPN (Instant Payment Notification) for the /book hosted button.
// IPN is account-wide, so it covers sales the REST app's webhook never
// sees. The route (src/app/api/webhooks/paypal-ipn/route.ts) is a thin
// wrapper around handleIpn; the logic lives here, with no "@/" imports or
// runtime imports, so scripts/test-orders.mjs can load it directly with
// Node and pass in the orders.ts functions.

export const IPN_HOST_LIVE = "https://ipnpb.paypal.com/cgi-bin/webscr";
export const IPN_HOST_SANDBOX = "https://ipnpb.sandbox.paypal.com/cgi-bin/webscr";

// Live unless PAYPAL_API_BASE points at the sandbox (same switch as the
// webhook, so one env var flips both).
export function ipnVerifyUrl(apiBase: string | undefined): string {
  return apiBase?.includes("sandbox") ? IPN_HOST_SANDBOX : IPN_HOST_LIVE;
}

// Decodes one application/x-www-form-urlencoded component to bytes, so the
// text can be decoded with the charset PayPal names (windows-1252 by
// default on older accounts, not UTF-8).
function percentDecodeToBytes(component: string): Uint8Array {
  const bytes: number[] = [];
  const text = component.replace(/\+/g, " ");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "%" && /^[0-9a-fA-F]{2}$/.test(text.slice(i + 1, i + 3))) {
      bytes.push(parseInt(text.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      // Raw non-encoded characters are ASCII in a form body.
      bytes.push(ch.charCodeAt(0) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

export function parseIpnBody(raw: Uint8Array): IpnParams {
  const body = new TextDecoder("latin1").decode(raw);
  const pairs = body
    .split("&")
    .filter(Boolean)
    .map((pair) => {
      const eq = pair.indexOf("=");
      return eq === -1 ? [pair, ""] : [pair.slice(0, eq), pair.slice(eq + 1)];
    });

  // Values are decoded with the message's own charset field.
  const charsetPair = pairs.find(([k]) => k === "charset");
  let charset = "windows-1252";
  if (charsetPair) {
    const named = new TextDecoder("latin1").decode(percentDecodeToBytes(charsetPair[1])).trim();
    if (named) charset = named;
  }
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    decoder = new TextDecoder("windows-1252");
  }

  const params: IpnParams = {};
  for (const [k, v] of pairs) {
    const key = decoder.decode(percentDecodeToBytes(k));
    params[key] = decoder.decode(percentDecodeToBytes(v));
  }
  return params;
}

export type IpnVerification = "VERIFIED" | "INVALID" | "ERROR";

// Posts the exact raw body back with cmd=_notify-validate first, as PayPal
// requires. Anything but a 200 "VERIFIED" / "INVALID" is ERROR.
export async function verifyIpn(
  raw: Uint8Array,
  verifyUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<IpnVerification> {
  const prefix = new TextEncoder().encode("cmd=_notify-validate&");
  const body = new Uint8Array(prefix.length + raw.length);
  body.set(prefix, 0);
  body.set(raw, prefix.length);

  try {
    const res = await fetchImpl(verifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "wakefieldwrites-ipn-listener",
      },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return "ERROR";
    const text = (await res.text()).trim();
    if (text === "VERIFIED") return "VERIFIED";
    if (text === "INVALID") return "INVALID";
    return "ERROR";
  } catch {
    return "ERROR";
  }
}

export type IpnDeps = {
  verifyUrl: string;
  fetchImpl?: typeof fetch;
  supabase: SupabaseClient;
  isIpnSale: (params: IpnParams) => boolean;
  buildOrderRowFromIpn: (params: IpnParams) => NewOrderRow;
  recordOrderRow: (
    supabase: SupabaseClient,
    row: NewOrderRow,
  ) => Promise<RecordOrderResult>;
  // Called (after the response, by the route) for a newly recorded order.
  onRecorded: (row: NewOrderRow, onHand: number | null) => void;
  // Optional: PayPal account email(s) that should receive these payments.
  // A verified IPN for a payment to anyone else is ignored (someone else's
  // button pointing its notify_url here).
  receiverEmails?: string[];
};

export type IpnOutcome = {
  status: number;
  // Short, secret-free description for logs and the response body.
  result: string;
};

// What the IPN route does with one notification. 200 for everything that
// isn't an error. 5xx (PayPal retries) when the sale couldn't be recorded:
// the database insert failed, or PayPal's verify endpoint couldn't be
// reached so the message couldn't be checked yet.
export async function handleIpn(raw: Uint8Array, deps: IpnDeps): Promise<IpnOutcome> {
  console.log(`PayPal IPN: verifying with ${deps.verifyUrl}`);

  const verification = await verifyIpn(raw, deps.verifyUrl, deps.fetchImpl);
  if (verification === "ERROR") {
    console.error("PayPal IPN: verify endpoint unreachable or unexpected reply; asking PayPal to retry");
    return { status: 503, result: "verify unavailable" };
  }
  if (verification === "INVALID") {
    console.error("PayPal IPN: PayPal said INVALID, nothing recorded");
    return { status: 200, result: "invalid" };
  }

  const params = parseIpnBody(raw);
  const txnId = params.txn_id;

  if (!deps.isIpnSale(params)) {
    console.log(
      `PayPal IPN: ignoring txn ${txnId ?? "(none)"} (txn_type=${params.txn_type ?? "none"}, payment_status=${params.payment_status ?? "none"})`,
    );
    return { status: 200, result: "ignored" };
  }

  if (!txnId) {
    console.error("PayPal IPN: completed sale with no txn_id, cannot record");
    return { status: 200, result: "no txn_id" };
  }

  if (deps.receiverEmails && deps.receiverEmails.length > 0) {
    const receiver = (params.receiver_email ?? params.business ?? "").toLowerCase();
    if (!deps.receiverEmails.includes(receiver)) {
      console.error(`PayPal IPN: txn ${txnId} was paid to a different account, ignoring`);
      return { status: 200, result: "wrong receiver" };
    }
  }

  let result: RecordOrderResult;
  try {
    result = await deps.recordOrderRow(deps.supabase, deps.buildOrderRowFromIpn(params));
  } catch (err) {
    console.error(`PayPal IPN: failed to record txn ${txnId}`, err);
    return { status: 500, result: "db insert failed" };
  }

  if (result.status === "duplicate") {
    return { status: 200, result: "duplicate" };
  }

  deps.onRecorded(result.row, result.onHand);
  return {
    status: 200,
    result: `recorded ${result.row.format ?? "unconfirmed"}`,
  };
}
