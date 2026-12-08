// Tests for src/lib/orders.ts and src/lib/paypal-ipn.ts (format detection,
// order recording from the webhook and IPN, de-duplication across both,
// the new-order email). Run with:  node --test scripts/test-orders.mjs
//
// Uses an in-memory stand-in for Supabase that mimics the unique
// paypal_order_id / paypal_capture_id keys and apply_order_inventory. The real SQL functions
// and RLS are tested against the database by
// supabase/tests/orders_inventory_test.sql.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseFormat,
  buildOrderRow,
  recordOrder,
  sendNewOrderEmail,
  buildNewOrderEmail,
  recordOrderRow,
  buildOrderRowFromIpn,
  buildOrderRowFromCapture,
  isIpnSale,
  classifyIpnOption,
  setFulfillmentStatus,
  deleteOrder,
} from "../src/lib/orders.ts";
import { handleIpn, parseIpnBody, ipnVerifyUrl, IPN_HOST_LIVE, IPN_HOST_SANDBOX } from "../src/lib/paypal-ipn.ts";

function fakeDb(stock) {
  const db = { orders: [], inventory: { ...stock }, rpcCalls: 0, nextId: 1 };
  db.client = {
    from(table) {
      assert.equal(table, "orders");
      return {
        insert(row) {
          return {
            async select() {
              // Both unique keys, like the real table: a conflict on either
              // is a Postgres unique_violation (23505).
              if (
                db.orders.some(
                  (o) =>
                    o.paypal_order_id === row.paypal_order_id ||
                    (row.paypal_capture_id != null && o.paypal_capture_id === row.paypal_capture_id),
                )
              ) {
                return { data: null, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
              }
              const saved = { ...row, id: db.nextId++, inventory_applied: false, shortfall: 0 };
              db.orders.push(saved);
              return { data: [{ id: saved.id }], error: null };
            },
          };
        },
      };
    },
    async rpc(name, args) {
      assert.equal(name, "apply_order_inventory");
      db.rpcCalls++;
      const order = db.orders.find((o) => o.id === args.p_order_id);
      if (!order || order.inventory_applied || !order.format) return { data: null, error: null };
      order.inventory_applied = true;
      db.inventory[order.format] -= order.quantity;
      const onHand = db.inventory[order.format];
      if (onHand < 0) order.shortfall = Math.min(order.quantity, -onHand);
      return { data: onHand, error: null };
    },
  };
  return db;
}

function paypalOrder(item, extra = {}) {
  return {
    id: "PP-1",
    payer: { name: { given_name: "Jane", surname: "Reader" }, email_address: "jane@example.com" },
    purchase_units: [
      {
        amount: { value: "25.00", currency_code: "USD" },
        items: item ? [item] : [],
        shipping: {
          name: { full_name: "Jane Reader" },
          address: {
            address_line_1: "1 Main St",
            admin_area_2: "Santa Rosa",
            admin_area_1: "NM",
            postal_code: "88435",
            country_code: "US",
          },
        },
        ...extra,
      },
    ],
  };
}

// Silence the expected warnings from recordOrder/sendNewOrderEmail.
for (const level of ["log", "warn", "error"]) console[level] = () => {};

// --- Format detection -------------------------------------------------------

test("parseFormat matches the three exact button names, case-insensitive", () => {
  assert.equal(parseFormat(["Paperback"]), "paperback");
  assert.equal(parseFormat(["HARDCOVER CASE LAMINATE"]), "hardcover_laminate");
  assert.equal(parseFormat(["hardcover w/paper sleeve"]), "hardcover_sleeve");
  assert.equal(parseFormat(["Hardcover w/Paper Sleeve - $40.00 USD"]), "hardcover_sleeve");
  assert.equal(parseFormat(["Hardcover  w/ Paper   Sleeve"]), "hardcover_sleeve");
});

test("parseFormat checks description and sku when the name has no format", () => {
  assert.equal(parseFormat(["Pulling the Thread (Signed)", "Hardcover Case Laminate - $35.00 USD", undefined]), "hardcover_laminate");
  assert.equal(parseFormat(["Signed copy", undefined, "paperback"]), "paperback");
});

test("parseFormat ignores a field listing every option", () => {
  assert.equal(
    parseFormat(["Signed: Paperback / Hardcover Case Laminate / Hardcover w/Paper Sleeve", "Paperback - $25.00 USD"]),
    "paperback",
  );
});

test("parseFormat flags anything unrecognized, ambiguous or conflicting", () => {
  assert.equal(parseFormat(["Hardcover"]), null);
  assert.equal(parseFormat(["Signed copy"]), null);
  assert.equal(parseFormat([]), null);
  assert.equal(parseFormat(["Paperback", "Hardcover Case Laminate"]), null);
});

test("buildOrderRow flags multi-item orders and keeps the raw item text", () => {
  const order = paypalOrder({ name: "Paperback", quantity: "1" });
  order.purchase_units[0].items.push({ name: "Paperback", quantity: "1" });
  const row = buildOrderRow("PP-1", order);
  assert.equal(row.format, null);
  assert.match(row.raw_item, /item 1: name: Paperback/);
  assert.match(row.raw_item, /item 2: name: Paperback/);
});

// --- Recording --------------------------------------------------------------

test("known format: records the order and decrements once", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const result = await recordOrder(db.client, "PP-1", paypalOrder({ name: "Paperback", quantity: "1" }));
  assert.equal(result.status, "recorded");
  assert.equal(result.row.format, "paperback");
  assert.equal(result.onHand, 9);
  assert.equal(db.orders.length, 1);
  assert.equal(db.inventory.paperback, 9);
  assert.equal(db.orders[0].raw_item, "item 1: name: Paperback | qty: 1");
});

test("unknown format: records the order, flagged, no decrement", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const result = await recordOrder(db.client, "PP-2", paypalOrder({ name: "Signed copy", description: "Hardcover", quantity: "1" }));
  assert.equal(result.status, "recorded");
  assert.equal(result.row.format, null);
  assert.equal(result.onHand, null);
  assert.equal(db.orders.length, 1);
  assert.equal(db.rpcCalls, 0);
  assert.deepEqual(db.inventory, { paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  assert.equal(db.orders[0].raw_item, "item 1: name: Signed copy | description: Hardcover | qty: 1");
});

test("duplicate retry: no second insert or decrement", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const order = paypalOrder({ name: "Hardcover Case Laminate", quantity: "2" });
  const first = await recordOrder(db.client, "PP-3", order);
  const retry = await recordOrder(db.client, "PP-3", order);
  assert.equal(first.status, "recorded");
  assert.deepEqual(retry, { status: "duplicate" });
  assert.equal(db.orders.length, 1);
  assert.equal(db.rpcCalls, 1);
  assert.equal(db.inventory.hardcover_laminate, 3);
});

test("stock below zero: records the order, count goes negative, shortfall kept", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const result = await recordOrder(db.client, "PP-4", paypalOrder({ name: "Hardcover w/Paper Sleeve", quantity: "3" }));
  assert.equal(result.status, "recorded");
  assert.equal(result.onHand, -2);
  assert.equal(db.inventory.hardcover_sleeve, -2);
  assert.equal(db.orders[0].shortfall, 2);
  assert.match(buildNewOrderEmail(result.row, result.onHand).text, /OVERSOLD: Hardcover w\/Paper Sleeve on hand is now -2/);
});

test("inventory error still leaves the order recorded", async () => {
  const db = fakeDb({ paperback: 10 });
  db.client.rpc = async () => ({ data: null, error: { message: "boom" } });
  const result = await recordOrder(db.client, "PP-5", paypalOrder({ name: "Paperback" }));
  assert.equal(result.status, "recorded");
  assert.equal(result.onHand, null);
  assert.equal(db.orders.length, 1);
});

test("insert failure throws so the webhook returns 5xx and PayPal retries", async () => {
  const client = {
    from: () => ({ insert: () => ({ select: async () => ({ data: null, error: { code: "08006", message: "down" } }) }) }),
  };
  await assert.rejects(recordOrder(client, "PP-6", paypalOrder({ name: "Paperback" })), /order insert failed/);
});

// --- Email ------------------------------------------------------------------

test("email skips quietly without RESEND_API_KEY and never calls fetch", async () => {
  delete process.env.RESEND_API_KEY;
  const realFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
  };
  try {
    const row = buildOrderRow("PP-7", paypalOrder({ name: "Paperback" }));
    assert.equal(await sendNewOrderEmail(row, 9), "skipped");
    assert.equal(called, false);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("email failures are swallowed", async () => {
  process.env.RESEND_API_KEY = "test-key";
  const realFetch = globalThis.fetch;
  try {
    const row = buildOrderRow("PP-8", paypalOrder({ name: "Paperback" }));
    globalThis.fetch = async () => {
      throw new Error("network down");
    };
    assert.equal(await sendNewOrderEmail(row, 9), "failed");
    globalThis.fetch = async () => new Response("bad domain", { status: 403 });
    assert.equal(await sendNewOrderEmail(row, 9), "failed");

    let sent;
    globalThis.fetch = async (url, init) => {
      sent = { url, body: JSON.parse(init.body), auth: init.headers.Authorization };
      return new Response("{}", { status: 200 });
    };
    assert.equal(await sendNewOrderEmail(row, 9), "sent");
    assert.equal(sent.url, "https://api.resend.com/emails");
    assert.deepEqual(sent.body.to, ["kyler@wakefieldwrites.com"]);
    assert.equal(sent.auth, "Bearer test-key");
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.RESEND_API_KEY;
  }
});

test("email content: buyer, format, quantity, amount, address, admin link", () => {
  const known = buildNewOrderEmail(buildOrderRow("PP-9", paypalOrder({ name: "Paperback", quantity: "2" })), 8);
  assert.match(known.subject, /Paperback x2 \(Jane Reader\)/);
  for (const part of ["Jane Reader <jane@example.com>", "Format: Paperback", "Quantity: 2", "Amount: 25.00 USD", "1 Main St", "Santa Rosa, NM 88435", "https://wakefieldwrites.com/admin/orders"]) {
    assert.ok(known.text.includes(part), `missing "${part}"`);
  }

  const flagged = buildNewOrderEmail(buildOrderRow("PP-10", paypalOrder({ name: "Signed copy" })), null);
  assert.match(flagged.subject, /UNCONFIRMED/);
  assert.match(flagged.text, /Format: UNCONFIRMED/);
  assert.match(flagged.text, /PayPal sent: item 1: name: Signed copy/);
});

// --- Webhook: capture id + capture with no order id -------------------------

test("webhook stores the capture id on the order", async () => {
  const db = fakeDb({ paperback: 10 });
  const result = await recordOrder(db.client, "PP-11", paypalOrder({ name: "Paperback" }), "CAP-11");
  assert.equal(result.status, "recorded");
  assert.equal(db.orders[0].paypal_capture_id, "CAP-11");
});

test("webhook capture with no order_id: records, flagged, no decrement, email", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const capture = {
    id: "CAP-NOORDER",
    amount: { value: "20.00", currency_code: "USD" },
    create_time: "2026-12-08T17:00:00Z",
  };
  const result = await recordOrderRow(db.client, buildOrderRowFromCapture(capture));
  assert.equal(result.status, "recorded");
  assert.equal(result.row.format, null);
  assert.equal(result.onHand, null);
  assert.equal(db.rpcCalls, 0);
  assert.deepEqual(db.inventory, { paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const saved = db.orders[0];
  assert.equal(saved.paypal_order_id, "capture-CAP-NOORDER");
  assert.equal(saved.paypal_capture_id, "CAP-NOORDER");
  assert.equal(saved.amount, "20.00");
  assert.match(saved.raw_item, /details missing, check PayPal/);
  assert.match(saved.raw_item, /time: 2026-12-08T17:00:00Z/);

  // The route sends the email for this row; check it goes out and says why.
  process.env.RESEND_API_KEY = "test-key";
  const realFetch = globalThis.fetch;
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = JSON.parse(init.body);
    return new Response("{}", { status: 200 });
  };
  try {
    assert.equal(await sendNewOrderEmail(result.row, result.onHand), "sent");
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.RESEND_API_KEY;
  }
  assert.match(sent.subject, /UNCONFIRMED/);
  assert.match(sent.text, /details missing, check PayPal/);
  assert.match(sent.text, /Amount: 20.00 USD/);

  // A PayPal retry of the same capture records nothing more.
  const retry = await recordOrderRow(db.client, buildOrderRowFromCapture(capture));
  assert.deepEqual(retry, { status: "duplicate" });
  assert.equal(db.orders.length, 1);
});

// --- IPN ----------------------------------------------------------------------

function ipnBody(fields) {
  return new TextEncoder().encode(new URLSearchParams(fields).toString());
}

const IPN_SALE = {
  mc_gross: "20.00",
  protection_eligibility: "Eligible",
  address_status: "confirmed",
  payer_id: "PAYERID123",
  address_street: "1 Main St\r\nApt 2",
  payment_date: "09:12:01 Dec 08, 2026 PST",
  payment_status: "Completed",
  charset: "UTF-8",
  address_zip: "88435",
  first_name: "Jane",
  last_name: "Reader",
  mc_fee: "1.19",
  address_country_code: "US",
  address_name: "Jane Reader",
  notify_version: "3.9",
  custom: "",
  payer_status: "verified",
  business: "kyler@example.com",
  address_country: "United States",
  address_city: "Santa Rosa",
  quantity: "1",
  payer_email: "jane@example.com",
  txn_id: "9AB12345CD678901E",
  payment_type: "instant",
  receiver_email: "kyler@example.com",
  txn_type: "web_accept",
  item_name: "Signed Copy",
  mc_currency: "USD",
  item_number: "",
  option_name1: "Format",
  option_selection1: "Paperback - $25.00 USD",
  residence_country: "US",
  address_state: "NM",
};

function ipnDeps(db, reply = "VERIFIED", extra = {}) {
  const calls = { verify: [], emails: [] };
  const deps = {
    verifyUrl: IPN_HOST_LIVE,
    fetchImpl: async (url, init) => {
      calls.verify.push({ url, body: new TextDecoder().decode(init.body) });
      if (reply instanceof Error) throw reply;
      return new Response(reply, { status: 200 });
    },
    supabase: db.client,
    isIpnSale,
    buildOrderRowFromIpn,
    recordOrderRow,
    onRecorded: (row, onHand) => calls.emails.push({ row, onHand }),
    ...extra,
  };
  return { deps, calls };
}

test("IPN host: Live by default, sandbox only when PAYPAL_API_BASE says sandbox", () => {
  assert.equal(ipnVerifyUrl(undefined), "https://ipnpb.paypal.com/cgi-bin/webscr");
  assert.equal(ipnVerifyUrl("https://api-m.paypal.com"), IPN_HOST_LIVE);
  assert.equal(ipnVerifyUrl("https://api-m.sandbox.paypal.com"), IPN_HOST_SANDBOX);
});

test("IPN verified Paperback sale: verifies the exact body, records, decrements once, emails", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const raw = ipnBody(IPN_SALE);
  const { deps, calls } = ipnDeps(db);
  const outcome = await handleIpn(raw, deps);
  assert.deepEqual(outcome, { status: 200, result: "recorded paperback" });

  // Exact raw body posted back, with cmd=_notify-validate first.
  assert.equal(calls.verify.length, 1);
  assert.equal(calls.verify[0].url, "https://ipnpb.paypal.com/cgi-bin/webscr");
  assert.equal(calls.verify[0].body, "cmd=_notify-validate&" + new TextDecoder().decode(raw));

  assert.equal(db.orders.length, 1);
  assert.equal(db.rpcCalls, 1);
  assert.equal(db.inventory.paperback, 9);
  const saved = db.orders[0];
  assert.equal(saved.paypal_order_id, "ipn-9AB12345CD678901E");
  assert.equal(saved.paypal_capture_id, "9AB12345CD678901E");
  assert.equal(saved.format, "paperback");
  assert.equal(saved.amount, "20.00");
  assert.equal(saved.currency, "USD");
  assert.equal(saved.buyer_name, "Jane Reader");
  assert.equal(saved.buyer_email, "jane@example.com");
  assert.equal(saved.quantity, 1);
  assert.deepEqual(saved.shipping_address, {
    address_line_1: "1 Main St",
    address_line_2: "Apt 2",
    admin_area_2: "Santa Rosa",
    admin_area_1: "NM",
    postal_code: "88435",
    country_code: "US",
  });
  assert.equal(
    saved.raw_item,
    "item_name: Signed Copy\nitem_number: \noption_name1: Format | option_selection1: Paperback - $25.00 USD\ncustom: ",
  );
  assert.equal(calls.emails.length, 1);
  assert.equal(calls.emails[0].onHand, 9);
  const email = buildNewOrderEmail(calls.emails[0].row, 9).text;
  assert.ok(email.includes("1 Main St\nApt 2\nSanta Rosa, NM 88435\nUS"));
});

test("IPN unrecognized option: records, flagged, no decrement, still emails", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const { deps, calls } = ipnDeps(db);
  const outcome = await handleIpn(
    ipnBody({ ...IPN_SALE, txn_id: "TXN-UNKNOWN", option_selection1: "Hardcover - $35.00 USD" }),
    deps,
  );
  assert.deepEqual(outcome, { status: 200, result: "recorded unconfirmed" });
  assert.equal(db.orders.length, 1);
  assert.equal(db.orders[0].format, null);
  assert.equal(db.rpcCalls, 0);
  assert.deepEqual(db.inventory, { paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  assert.match(db.orders[0].raw_item, /option_selection1: Hardcover - \$35.00 USD/);
  assert.equal(calls.emails.length, 1);
});

test("IPN format found in any option, item name, item number or custom", () => {
  const sleeve = buildOrderRowFromIpn({ ...IPN_SALE, option_name1: "Signed", option_selection1: "Yes", option_name2: "Format", option_selection2: "Hardcover w/Paper Sleeve - $40.00 USD" });
  assert.equal(sleeve.format, "hardcover_sleeve");
  assert.match(sleeve.raw_item, /option_name2: Format \| option_selection2: Hardcover w\/Paper Sleeve/);
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, option_selection1: "", item_name: "Hardcover Case Laminate" }).format, "hardcover_laminate");
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, option_selection1: "", item_number: "paperback" }).format, "paperback");
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, option_selection1: "", custom: "Paperback" }).format, "paperback");
  // Conflicting fields: flagged, never guessed.
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, item_name: "Hardcover Case Laminate" }).format, null);
});

test("IPN cart: one item is read from numbered fields; several items are flagged", () => {
  const cart = {
    ...IPN_SALE, txn_type: "cart", item_name: undefined, quantity: undefined, option_name1: undefined, option_selection1: undefined,
    num_cart_items: "1", item_name1: "Signed Copy", quantity1: "2", option_name1_1: "Format", option_selection1_1: "Paperback - $25.00 USD",
  };
  for (const k of Object.keys(cart)) if (cart[k] === undefined) delete cart[k];
  const one = buildOrderRowFromIpn(cart);
  assert.equal(one.format, "paperback");
  assert.equal(one.quantity, 2);
  assert.match(one.raw_item, /item_name1: Signed Copy/);
  assert.match(one.raw_item, /option_name1_1: Format \| option_selection1_1: Paperback/);
  assert.equal(buildOrderRowFromIpn({ ...cart, num_cart_items: "2", item_name2: "Signed Copy" }).format, null);
});

test("IPN duplicate retry: no second insert or decrement, no second email", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const { deps, calls } = ipnDeps(db);
  const raw = ipnBody(IPN_SALE);
  assert.equal((await handleIpn(raw, deps)).result, "recorded paperback");
  assert.deepEqual(await handleIpn(raw, deps), { status: 200, result: "duplicate" });
  assert.equal(db.orders.length, 1);
  assert.equal(db.rpcCalls, 1);
  assert.equal(db.inventory.paperback, 9);
  assert.equal(calls.emails.length, 1);
});

test("same sale by webhook then IPN (and IPN then webhook): recorded and decremented once", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  await recordOrder(db.client, "ORDER-X", paypalOrder({ name: "Paperback" }), "9AB12345CD678901E");
  const { deps } = ipnDeps(db);
  assert.equal((await handleIpn(ipnBody(IPN_SALE), deps)).result, "duplicate");
  assert.equal(db.orders.length, 1);
  assert.equal(db.inventory.paperback, 9);

  const db2 = fakeDb({ paperback: 10 });
  const { deps: deps2 } = ipnDeps(db2);
  await handleIpn(ipnBody(IPN_SALE), deps2);
  const late = await recordOrder(db2.client, "ORDER-X", paypalOrder({ name: "Paperback" }), "9AB12345CD678901E");
  assert.deepEqual(late, { status: "duplicate" });
  assert.equal(db2.orders.length, 1);
  assert.equal(db2.inventory.paperback, 9);
});

test("IPN INVALID: nothing recorded, 200", async () => {
  const db = fakeDb({ paperback: 10 });
  const { deps, calls } = ipnDeps(db, "INVALID");
  assert.deepEqual(await handleIpn(ipnBody(IPN_SALE), deps), { status: 200, result: "invalid" });
  assert.equal(db.orders.length, 0);
  assert.equal(db.rpcCalls, 0);
  assert.equal(calls.emails.length, 0);
});

test("IPN verify endpoint down or odd reply: nothing recorded, 503 so PayPal retries", async () => {
  for (const reply of [new Error("network down"), "<html>maintenance</html>"]) {
    const db = fakeDb({ paperback: 10 });
    const { deps } = ipnDeps(db, reply);
    assert.deepEqual(await handleIpn(ipnBody(IPN_SALE), deps), { status: 503, result: "verify unavailable" });
    assert.equal(db.orders.length, 0);
  }
});

test("IPN non-sale or not completed: acknowledged and ignored", async () => {
  const db = fakeDb({ paperback: 10 });
  const { deps } = ipnDeps(db);
  for (const fields of [
    { ...IPN_SALE, payment_status: "Pending" },
    { ...IPN_SALE, payment_status: "Refunded", txn_type: "" },
    { ...IPN_SALE, txn_type: "subscr_payment" },
    { ...IPN_SALE, txn_type: "new_case" },
  ]) {
    assert.deepEqual(await handleIpn(ipnBody(fields), deps), { status: 200, result: "ignored" });
  }
  for (const t of ["web_accept", "cart", "express_checkout", "merch_pmt"]) {
    assert.equal(isIpnSale({ payment_status: "Completed", txn_type: t }), true);
  }
  assert.equal(db.orders.length, 0);
});

test("IPN paid to a different account is ignored when receiver emails are configured", async () => {
  const db = fakeDb({ paperback: 10 });
  const { deps } = ipnDeps(db, "VERIFIED", { receiverEmails: ["kyler@example.com"] });
  assert.equal((await handleIpn(ipnBody({ ...IPN_SALE, receiver_email: "someone@else.com", business: "someone@else.com" }), deps)).result, "wrong receiver");
  assert.equal(db.orders.length, 0);
  assert.equal((await handleIpn(ipnBody({ ...IPN_SALE, receiver_email: "Kyler@Example.com" }), deps)).result, "recorded paperback");
});

test("IPN insert failure returns 500 so PayPal retries", async () => {
  const client = {
    from: () => ({ insert: () => ({ select: async () => ({ data: null, error: { code: "08006", message: "down" } }) }) }),
  };
  const { deps } = ipnDeps({ client });
  assert.deepEqual(await handleIpn(ipnBody(IPN_SALE), deps), { status: 500, result: "db insert failed" });
});

test("IPN body decoding honours the charset field (windows-1252 default)", () => {
  // "José" in windows-1252 is Jos%E9; in UTF-8 it is Jos%C3%A9.
  const enc = (s) => new TextEncoder().encode(s);
  assert.equal(parseIpnBody(enc("first_name=Jos%E9&charset=windows-1252")).first_name, "José");
  assert.equal(parseIpnBody(enc("first_name=Jos%E9")).first_name, "José");
  assert.equal(parseIpnBody(enc("first_name=Jos%C3%A9&charset=UTF-8")).first_name, "José");
  assert.equal(parseIpnBody(enc("item_name=Hardcover+w%2FPaper+Sleeve")).item_name, "Hardcover w/Paper Sleeve");
});

// --- Delivery instructions ----------------------------------------------------

// The first real IPN (2026-12-08), cart style, fields as PayPal sent them.
const REAL_CART_IPN = {
  ...IPN_SALE,
  txn_type: "cart",
  txn_id: "2Y8436640N0946808",
  num_cart_items: "1",
  item_name1: "Supporting the Author",
  item_number1: "",
  quantity1: "1",
  // PayPal sent option 2 before option 1.
  option_name2_1: "Write specific instructions for delivery.",
  option_selection2_1: "test",
  option_name1_1: "Pulling the Thread - Signed",
  option_selection1_1: "Paperback",
};
for (const k of ["item_name", "item_number", "quantity", "option_name1", "option_selection1"]) delete REAL_CART_IPN[k];

test("instructions: cart-style option (the real 2026-12-08 IPN) is saved; raw_item unchanged", () => {
  const row = buildOrderRowFromIpn(REAL_CART_IPN);
  assert.equal(row.delivery_instructions, "test");
  assert.equal(row.format, "paperback");
  assert.equal(row.extra_options, null);
  // Exactly the raw_item stored on the real order.
  assert.equal(
    row.raw_item,
    "item_name1: Supporting the Author\nitem_number1: \noption_name2_1: Write specific instructions for delivery. | option_selection2_1: test\noption_name1_1: Pulling the Thread - Signed | option_selection1_1: Paperback\ncustom: ",
  );
});

test("instructions: web_accept-style option is saved", () => {
  const row = buildOrderRowFromIpn({
    ...IPN_SALE,
    option_name2: "Inscription",
    option_selection2: "To Jane, happy birthday!",
  });
  assert.equal(row.delivery_instructions, "To Jane, happy birthday!");
  assert.equal(row.format, "paperback");
  assert.equal(row.extra_options, null);
});

test("instructions: memo used only when no option matched", () => {
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, memo: "Please sign to Sam" }).delivery_instructions, "Please sign to Sam");
  assert.equal(
    buildOrderRowFromIpn({ ...IPN_SALE, memo: "memo text", option_name2: "Gift note", option_selection2: "option text" }).delivery_instructions,
    "option text",
  );
});

test("instructions: none sent, or blank, is null", () => {
  assert.equal(buildOrderRowFromIpn(IPN_SALE).delivery_instructions, null);
  assert.equal(buildOrderRowFromIpn({ ...REAL_CART_IPN, option_selection2_1: "   " }).delivery_instructions, null);
  assert.equal(buildOrderRowFromIpn({ ...IPN_SALE, memo: "" }).delivery_instructions, null);
});

test("instructions mentioning an edition don't pick or contradict the format", () => {
  const conflicting = buildOrderRowFromIpn({ ...REAL_CART_IPN, option_selection2_1: "Sign the Hardcover Case Laminate one please" });
  assert.equal(conflicting.format, "paperback");
  assert.equal(conflicting.delivery_instructions, "Sign the Hardcover Case Laminate one please");
  const onlyNote = buildOrderRowFromIpn({ ...REAL_CART_IPN, option_selection1_1: "", option_selection2_1: "paperback please" });
  assert.equal(onlyNote.format, null);
});

test("unrecognised extra option: kept in raw_item and flagged", () => {
  const row = buildOrderRowFromIpn({ ...REAL_CART_IPN, option_name3_1: "Gift wrap", option_selection3_1: "Yes" });
  assert.equal(row.extra_options, "Gift wrap");
  assert.equal(row.format, "paperback");
  assert.match(row.raw_item, /option_name3_1: Gift wrap \| option_selection3_1: Yes/);
  const email = buildNewOrderEmail(row, 9).text;
  assert.match(email, /CHECK PAYPAL FOR EXTRA OPTIONS: .*\(Gift wrap\)/);
});

test("option classification: name first, then selection", () => {
  assert.equal(classifyIpnOption("Pulling the Thread - Signed", "Paperback"), "format");
  assert.equal(classifyIpnOption("Format", "Hardcover"), "format");
  assert.equal(classifyIpnOption("Write specific instructions for delivery.", "paperback"), "instructions");
  assert.equal(classifyIpnOption("Message for Kyler", "hi"), "instructions");
  assert.equal(classifyIpnOption("Choose", "Hardcover w/Paper Sleeve - $40.00 USD"), "format");
  assert.equal(classifyIpnOption("Gift wrap", "Yes"), "extra");
});

test("email leads with the instructions, or says there are none", () => {
  const withNote = buildNewOrderEmail(buildOrderRowFromIpn(REAL_CART_IPN), 9);
  assert.match(withNote.subject, /HAS INSTRUCTIONS/);
  assert.ok(withNote.text.startsWith("DELIVERY INSTRUCTIONS FROM THE BUYER:\ntest\n"));
  const without = buildNewOrderEmail(buildOrderRowFromIpn(IPN_SALE), 9);
  assert.doesNotMatch(without.subject, /INSTRUCTIONS/);
  assert.ok(without.text.startsWith("No special instructions."));
});

test("IPN with instructions is recorded with them end to end", async () => {
  const db = fakeDb({ paperback: 10, hardcover_laminate: 5, hardcover_sleeve: 1 });
  const { deps } = ipnDeps(db);
  assert.equal((await handleIpn(ipnBody(REAL_CART_IPN), deps)).result, "recorded paperback");
  assert.equal(db.orders[0].delivery_instructions, "test");
  assert.equal(db.inventory.paperback, 9);
});

test("webhook orders carry no instructions field (nothing guessed)", () => {
  const row = buildOrderRow("PP-12", paypalOrder({ name: "Paperback", description: "Write specific instructions: test" }));
  assert.equal(row.delivery_instructions, null);
  assert.equal(buildOrderRowFromCapture({ id: "C" }).delivery_instructions, null);
});

// --- Fulfillment status + delete helpers ------------------------------------
// The trigger (shipped_at) and the atomic delete/restock are database logic,
// tested in supabase/tests/orders_inventory_test.sql. These check the calls.

test("setFulfillmentStatus updates only fulfillment_status and returns shipped_at", async () => {
  let sent;
  const client = {
    from: (table) => ({
      update: (values) => ({
        eq: (col, id) => ({
          select: async () => {
            sent = { table, values, col, id };
            return { data: [{ id, shipped_at: values.fulfillment_status === "shipped" ? "2026-12-08T22:00:00Z" : null }], error: null };
          },
        }),
      }),
    }),
  };
  assert.deepEqual(await setFulfillmentStatus(client, 20, "shipped"), { ok: true, shippedAt: "2026-12-08T22:00:00Z" });
  assert.deepEqual(sent, { table: "orders", values: { fulfillment_status: "shipped" }, col: "id", id: 20 });
  assert.deepEqual(await setFulfillmentStatus(client, 20, "new"), { ok: true, shippedAt: null });
  const denied = { from: () => ({ update: () => ({ eq: () => ({ select: async () => ({ data: null, error: { message: "permission denied" } }) }) }) }) };
  assert.deepEqual(await setFulfillmentStatus(denied, 20, "new"), { ok: false, error: "permission denied" });
  const none = { from: () => ({ update: () => ({ eq: () => ({ select: async () => ({ data: [], error: null }) }) }) }) };
  assert.deepEqual(await setFulfillmentStatus(none, 999, "new"), { ok: false, error: "Order not found" });
});

test("deleteOrder calls delete_order with the restock choice and reports failures", async () => {
  const calls = [];
  const client = {
    rpc: async (name, args) => {
      calls.push({ name, args });
      return { data: { format: "paperback", quantity: 1, restocked: args.p_restock, on_hand: args.p_restock ? 10 : null }, error: null };
    },
  };
  assert.deepEqual(await deleteOrder(client, 20, true), { ok: true, result: { format: "paperback", quantity: 1, restocked: true, on_hand: 10 } });
  assert.deepEqual(await deleteOrder(client, 21, false), { ok: true, result: { format: "paperback", quantity: 1, restocked: false, on_hand: null } });
  assert.deepEqual(calls.map((c) => c.args), [{ p_order_id: 20, p_restock: true }, { p_order_id: 21, p_restock: false }]);
  const failing = { rpc: async () => ({ data: null, error: { message: "No inventory row for format paperback" } }) };
  assert.deepEqual(await deleteOrder(failing, 20, true), { ok: false, error: "No inventory row for format paperback" });
  const gone = { rpc: async () => ({ data: null, error: null }) };
  assert.deepEqual(await deleteOrder(gone, 20, true), { ok: true, result: null });
});
