"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { createServiceClient } from "@/lib/supabase-service";
import {
  FORMAT_LABELS,
  FULFILLMENT_LABELS,
  deleteOrder as deleteOrderRow,
  isBookFormat,
  isFulfillmentStatus,
  setFulfillmentStatus,
} from "@/lib/orders";
import { setAdminFlash } from "@/lib/adminFlash";

// Server Actions bypass the proxy matcher, so each one re-checks auth
// itself (same pattern as reviews/actions.ts). The accounts build will
// tighten this to an admin-role check.
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return supabase;
}

function refresh() {
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

// Kyler's hand correction of an on-hand count. Runs as the signed-in admin
// through the "Admin can update inventory counts" RLS policy. Negative
// values are allowed so an oversold count can be entered as-is.
export async function updateInventoryCount(formData: FormData) {
  const supabase = await requireAdmin();

  const format = formData.get("format");
  const count = Number(formData.get("count"));
  if (!isBookFormat(format)) return setAdminFlash("error", "Unknown format");
  if (!Number.isInteger(count) || count < -1000 || count > 100000) {
    return setAdminFlash("error", "On-hand count must be a whole number");
  }

  const { data, error } = await supabase
    .from("inventory")
    .update({ signed_copies_on_hand: count, updated_at: new Date().toISOString() })
    .eq("format", format)
    .select("format");

  if (error) return setAdminFlash("error", `Inventory update failed: ${error.message}`);
  if (!data || data.length === 0) return setAdminFlash("error", "Inventory row not found");

  refresh();
  await setAdminFlash("success", `Inventory updated: ${count} on hand.`);
}

// Sets the edition on a flagged (unconfirmed) order and applies it to
// inventory. set_order_format only acts while the order is still
// unconfirmed and un-applied, so it can never decrement twice. It's
// executable by service_role only, hence the service client -- called
// only after requireAdmin() above has checked the session.
export async function setOrderFormat(formData: FormData) {
  await requireAdmin();

  const orderId = Number(formData.get("orderId"));
  const format = formData.get("format");
  if (!Number.isInteger(orderId)) return setAdminFlash("error", "Bad order id");
  if (!isBookFormat(format)) return setAdminFlash("error", "Choose a format first");

  const { error } = await createServiceClient().rpc("set_order_format", {
    p_order_id: orderId,
    p_format: format,
  });

  if (error) return setAdminFlash("error", `Setting the format failed: ${error.message}`);

  refresh();
  await setAdminFlash("success", "Format set and inventory updated.");
}

// New -> Packaged -> Shipped (or back). Runs as the signed-in admin through
// the "Admin can update order fulfillment status" policy, which with the
// column grant can change only fulfillment_status/shipped_at. A trigger
// sets shipped_at on "shipped" and clears it when moved back.
export async function updateFulfillmentStatus(formData: FormData) {
  const supabase = await requireAdmin();

  const orderId = Number(formData.get("orderId"));
  const status = formData.get("status");
  if (!Number.isInteger(orderId)) return setAdminFlash("error", "Bad order id");
  if (!isFulfillmentStatus(status)) return setAdminFlash("error", "Unknown status");

  const result = await setFulfillmentStatus(supabase, orderId, status);
  if (!result.ok) return setAdminFlash("error", `Status update failed: ${result.error}`);

  refresh();
  await setAdminFlash("success", `Order marked ${FULFILLMENT_LABELS[status]}.`);
}

// Deletes an order (meant for test orders), optionally putting the copies
// back in stock. delete_order() does both in one transaction and is
// service_role only, hence the service client -- called only after
// requireAdmin() has checked the session.
export async function deleteOrder(formData: FormData) {
  await requireAdmin();

  const orderId = Number(formData.get("orderId"));
  if (!Number.isInteger(orderId)) return setAdminFlash("error", "Bad order id");
  const restock = formData.get("restock") === "on";

  const result = await deleteOrderRow(createServiceClient(), orderId, restock);
  if (!result.ok) {
    return setAdminFlash("error", `Delete failed, nothing changed: ${result.error}`);
  }
  if (!result.result) return setAdminFlash("error", "Order not found (already deleted?)");

  refresh();
  const { restocked, on_hand, format, quantity } = result.result;
  await setAdminFlash(
    "success",
    restocked && format
      ? `Order deleted. ${quantity} put back: ${FORMAT_LABELS[format]} now ${on_hand} on hand.`
      : "Order deleted. Stock not changed.",
  );
}
