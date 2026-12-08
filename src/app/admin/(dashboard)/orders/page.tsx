import type { Metadata } from "next";
import { createClient } from "@/lib/supabase-server";
import { OrdersView, type AdminInventory, type AdminOrder } from "./OrdersView";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const [
    { data: orderData, error: orderError },
    { data: inventoryData, error: inventoryError },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, created_at, paypal_order_id, paypal_capture_id, format, quantity, buyer_name, buyer_email, shipping_address, amount, currency, status, raw_item, inventory_applied, shortfall, format_set_manually_at",
      )
      .order("created_at", { ascending: false }),
    supabase.from("inventory").select("format, signed_copies_on_hand, updated_at"),
  ]);

  // A failed query must show as an error, never as "no orders".
  if (orderError) console.error("Admin orders: orders query failed", orderError);
  if (inventoryError) console.error("Admin orders: inventory query failed", inventoryError);

  return (
    <OrdersView
      orders={(orderData ?? []) as AdminOrder[]}
      inventory={(inventoryData ?? []) as AdminInventory[]}
      ordersError={orderError?.message ?? null}
      inventoryError={inventoryError?.message ?? null}
    />
  );
}
