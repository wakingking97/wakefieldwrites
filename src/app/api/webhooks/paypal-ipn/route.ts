import { after, NextResponse, type NextRequest } from "next/server";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase-service";
import {
  buildOrderRowFromIpn,
  isIpnSale,
  recordOrderRow,
  sendNewOrderEmail,
} from "@/lib/orders";
import { handleIpn, ipnVerifyUrl } from "@/lib/paypal-ipn";

// PayPal IPN listener. IPN is account-wide, so it records the /book hosted
// button's sales, which never reach the REST app's webhook
// (/api/webhooks/paypal). Logic lives in src/lib/paypal-ipn.ts; recording
// and the email are shared with the webhook (src/lib/orders.ts), and a sale
// arriving by both paths is recorded and decremented once.
//
// Env: no secrets of its own. PAYPAL_API_BASE (sandbox host when it
// contains "sandbox", Live otherwise), SUPABASE_SERVICE_ROLE_KEY,
// optionally RESEND_API_KEY, and optionally PAYPAL_IPN_RECEIVER_EMAILS
// (comma-separated PayPal account emails that should receive the money).

export async function POST(request: NextRequest) {
  if (!isSupabaseServiceConfigured) {
    console.error("PayPal IPN: Supabase service role not configured");
    return NextResponse.json({ error: "not configured" }, { status: 500 });
  }

  const raw = new Uint8Array(await request.arrayBuffer());

  const receiverEmails = (process.env.PAYPAL_IPN_RECEIVER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const outcome = await handleIpn(raw, {
    verifyUrl: ipnVerifyUrl(process.env.PAYPAL_API_BASE),
    supabase: createServiceClient(),
    isIpnSale,
    buildOrderRowFromIpn,
    recordOrderRow,
    receiverEmails,
    // after() sends the email once the response is out; sendNewOrderEmail
    // never throws, so it can't change what PayPal sees.
    onRecorded: (row, onHand) => after(() => sendNewOrderEmail(row, onHand)),
  });

  return NextResponse.json({ result: outcome.result }, { status: outcome.status });
}
