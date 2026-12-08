import Link from "next/link";
import {
  FORMATS,
  FORMAT_LABELS,
  FULFILLMENT_LABELS,
  FULFILLMENT_STATUSES,
  formatAddress,
  type BookFormat,
  type FulfillmentStatus,
  type PayPalAddress,
} from "@/lib/orders";
import {
  deleteOrder,
  setOrderFormat,
  updateFulfillmentStatus,
  updateInventoryCount,
} from "./actions";

export type AdminOrder = {
  id: number;
  created_at: string;
  paypal_order_id: string;
  paypal_capture_id: string | null;
  format: BookFormat | null;
  quantity: number;
  buyer_name: string | null;
  buyer_email: string | null;
  shipping_address: PayPalAddress | null;
  amount: string | number | null;
  currency: string | null;
  status: string;
  raw_item: string | null;
  inventory_applied: boolean;
  shortfall: number;
  format_set_manually_at: string | null;
  delivery_instructions: string | null;
  extra_options: string | null;
  fulfillment_status: FulfillmentStatus;
  shipped_at: string | null;
};

export const ORDER_FILTERS = ["all", "toship", "shipped"] as const;
export type OrderFilter = (typeof ORDER_FILTERS)[number];

const FILTER_LABELS: Record<OrderFilter, string> = {
  all: "All",
  toship: "To ship",
  shipped: "Shipped",
};

const STATUS_BADGE: Record<FulfillmentStatus, string> = {
  new: "border-sky-400 bg-sky-400/15 text-sky-300",
  packaged: "border-amber-400 bg-amber-400/15 text-amber-300",
  shipped: "border-emerald-400 bg-emerald-400/15 text-emerald-300",
};

// To ship (new, packaged) first, then shipped; newest on top in each.
export function sortAndFilterOrders(orders: AdminOrder[], filter: OrderFilter): AdminOrder[] {
  const toShip = (o: AdminOrder) => o.fulfillment_status !== "shipped";
  return orders
    .filter((o) => filter === "all" || (filter === "toship" ? toShip(o) : !toShip(o)))
    .sort((a, b) => {
      if (toShip(a) !== toShip(b)) return toShip(a) ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    });
}

export type AdminInventory = {
  format: BookFormat;
  signed_copies_on_hand: number;
  updated_at: string;
};

const inputClass =
  "rounded-md border border-line bg-background px-3 py-2 text-sm text-foreground";
// Where the order came from. IPN rows are keyed "ipn-<txn_id>"; everything
// else (including "capture-<id>" rows) came from the REST webhook.
export function orderSource(order: Pick<AdminOrder, "paypal_order_id">): "IPN" | "Webhook" {
  return order.paypal_order_id.startsWith("ipn-") ? "IPN" : "Webhook";
}

// No buyer (name or email) or no shipping address: Kyler has to look the
// sale up in PayPal before he can ship it.
export function isMissingDetails(order: AdminOrder): boolean {
  const noBuyer = !order.buyer_name && !order.buyer_email;
  const noAddress = !formatAddress(order.shipping_address);
  return noBuyer || noAddress;
}

const buttonClass =
  "rounded-full bg-accent px-4 py-2 text-xs font-medium text-black transition-opacity hover:opacity-90";

export function OrdersView({
  orders,
  inventory,
  ordersError = null,
  inventoryError = null,
  filter = "all",
}: {
  orders: AdminOrder[];
  inventory: AdminInventory[];
  ordersError?: string | null;
  inventoryError?: string | null;
  filter?: OrderFilter;
}) {
  const flagged = orders.filter((o) => o.format === null);
  const extraOptionOrders = orders.filter((o) => o.extra_options);
  const toShipCount = orders.filter((o) => o.fulfillment_status !== "shipped").length;
  const shown = sortAndFilterOrders(orders, filter);
  const missingDetails = orders.filter(isMissingDetails);
  const oversold = inventory.filter((i) => i.signed_copies_on_hand < 0);

  return (
    <div>
      <h1 className="font-serif text-2xl text-foreground">Orders</h1>

      {(ordersError || inventoryError) && (
        <div
          role="alert"
          className="mt-6 space-y-2 rounded-lg border-2 border-red-500 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <p className="font-medium">
            Couldn&rsquo;t load {ordersError ? "orders" : "inventory"} from
            the database. The list below is NOT a real &ldquo;no
            orders&rdquo;. Reload the page; if this keeps happening, check
            Supabase.
          </p>
          {ordersError && <p className="font-mono text-xs">Orders: {ordersError}</p>}
          {inventoryError && (
            <p className="font-mono text-xs">Inventory: {inventoryError}</p>
          )}
        </div>
      )}

      {(flagged.length > 0 ||
        oversold.length > 0 ||
        missingDetails.length > 0 ||
        extraOptionOrders.length > 0) && (
        <div className="mt-6 space-y-2 rounded-lg border border-red-400 p-4 text-sm text-red-400">
          {missingDetails.length > 0 && (
            <p>
              {missingDetails.length} order
              {missingDetails.length === 1 ? " is" : "s are"} missing buyer or
              shipping details. Look {missingDetails.length === 1 ? "it" : "them"}{" "}
              up in PayPal before shipping.
            </p>
          )}
          {extraOptionOrders.length > 0 && (
            <p>
              {extraOptionOrders.length} order
              {extraOptionOrders.length === 1 ? " has" : "s have"} button
              options the site doesn&rsquo;t recognise. Check PayPal for extra
              options.
            </p>
          )}
          {flagged.length > 0 && (
            <p>
              {flagged.length} order{flagged.length === 1 ? "" : "s"} with an
              unconfirmed format. Set the format below so inventory is
              counted.
            </p>
          )}
          {oversold.map((i) => (
            <p key={i.format}>
              {FORMAT_LABELS[i.format]} is oversold by{" "}
              {Math.abs(i.signed_copies_on_hand)}. Restock, or correct the
              count below.
            </p>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {FORMATS.map((format) => {
          const row = inventory.find((i) => i.format === format);
          const count = row?.signed_copies_on_hand ?? null;
          const negative = count !== null && count < 0;
          return (
            <div
              key={format}
              className="rounded-lg border border-line bg-surface p-5"
            >
              <p className="text-xs uppercase tracking-[0.15em] text-accent">
                {FORMAT_LABELS[format]} on hand
              </p>
              <p
                className={`mt-2 font-serif text-3xl ${
                  negative ? "text-red-400" : "text-foreground"
                }`}
              >
                {count ?? "—"}
              </p>
              {negative && (
                <p className="mt-1 text-xs text-red-400">
                  Oversold by {Math.abs(count)}. Restock needed.
                </p>
              )}
              {row && (
                <form action={updateInventoryCount} className="mt-4">
                  <input type="hidden" name="format" value={format} />
                  <label className="text-xs text-muted" htmlFor={`count-${format}`}>
                    Edit on-hand count
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id={`count-${format}`}
                      name="count"
                      type="number"
                      step={1}
                      required
                      defaultValue={count ?? 0}
                      className={`${inputClass} w-24`}
                    />
                    <button type="submit" className={buttonClass}>
                      Save
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-2">
        {ORDER_FILTERS.map((f) => (
          <Link
            key={f}
            href={f === "all" ? "/admin/orders" : `/admin/orders?show=${f}`}
            aria-current={f === filter ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium ${
              f === filter
                ? "border-accent bg-accent text-black"
                : "border-line text-muted hover:text-foreground"
            }`}
          >
            {FILTER_LABELS[f]}
            {f === "toship" ? ` (${toShipCount})` : ""}
          </Link>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {orders.length > 0 && shown.length === 0 && (
          <p className="text-sm text-muted">
            No {filter === "shipped" ? "shipped orders" : "orders to ship"}.
          </p>
        )}
        {orders.length === 0 && !ordersError && (
          <p className="text-sm text-muted">
            No orders yet. Orders appear here automatically once the PayPal
            webhook is live and receiving real purchases.
          </p>
        )}

        {shown.map((order) => {
          const address = formatAddress(order.shipping_address);
          const missing = isMissingDetails(order);
          return (
            <div
              key={order.id}
              className={`rounded-lg border bg-surface p-4 text-sm ${
                order.format === null || missing ? "border-red-400" : "border-line"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                    {order.buyer_name || "Unknown buyer"}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${STATUS_BADGE[order.fulfillment_status]}`}
                    >
                      {FULFILLMENT_LABELS[order.fulfillment_status]}
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    {order.format === null ? (
                      <span className="font-medium text-red-400">
                        FORMAT UNCONFIRMED
                      </span>
                    ) : (
                      FORMAT_LABELS[order.format]
                    )}{" "}
                    &middot; qty {order.quantity} &middot;{" "}
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                  {order.buyer_email && (
                    <p className="text-xs text-muted">{order.buyer_email}</p>
                  )}
                </div>
                <div className="sm:text-right">
                  <p className="text-foreground">
                    {order.amount ? `${order.amount} ${order.currency ?? ""}` : "—"}
                  </p>
                  <p className="text-xs uppercase tracking-[0.1em] text-muted">
                    {order.status} &middot; {orderSource(order)}
                  </p>
                </div>
              </div>

              {order.delivery_instructions ? (
                <div className="mt-4 rounded-md border-2 border-amber-400 bg-amber-400/15 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                    Delivery instructions from the buyer
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-base text-foreground">
                    {order.delivery_instructions}
                  </p>
                </div>
              ) : (
                <div className="mt-4 rounded-md border border-line px-3 py-2">
                  <p className="text-xs text-muted">No special instructions</p>
                </div>
              )}

              {order.extra_options && (
                <div className="mt-3 rounded-md border border-red-400 p-3 text-xs text-red-400">
                  <p className="font-medium">
                    Check PayPal for extra options: {order.extra_options}
                  </p>
                  {order.format !== null && (
                    <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-foreground">
                      {order.raw_item ?? "(nothing)"}
                    </pre>
                  )}
                </div>
              )}

              {address && (
                <p className="mt-3 whitespace-pre-line text-xs text-muted">
                  {address}
                </p>
              )}

              {missing && (
                <p className="mt-3 text-xs font-medium text-red-400">
                  DETAILS MISSING: no{" "}
                  {[
                    !order.buyer_name && !order.buyer_email && "buyer",
                    !address && "shipping address",
                  ]
                    .filter(Boolean)
                    .join(" or ")}{" "}
                  came with this sale. Check PayPal
                  {order.paypal_capture_id
                    ? ` (transaction ${order.paypal_capture_id})`
                    : ""}{" "}
                  before shipping.
                </p>
              )}

              {order.shortfall > 0 && (
                <p className="mt-3 text-xs text-red-400">
                  Oversold: {order.shortfall} cop
                  {order.shortfall === 1 ? "y" : "ies"} short when this order
                  came in.
                </p>
              )}

              {order.format_set_manually_at && (
                <p className="mt-3 text-xs text-muted">
                  Format set by hand{" "}
                  {new Date(order.format_set_manually_at).toLocaleString()}.
                </p>
              )}

              {order.format === null && (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-xs text-muted">PayPal sent:</p>
                  <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-foreground">
                    {order.raw_item ?? "(nothing)"}
                  </pre>
                  <form
                    action={setOrderFormat}
                    className="mt-3 flex flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="orderId" value={order.id} />
                    <select
                      name="format"
                      required
                      defaultValue=""
                      aria-label="Format"
                      className={inputClass}
                    >
                      <option value="" disabled>
                        Choose format…
                      </option>
                      {FORMATS.map((f) => (
                        <option key={f} value={f}>
                          {FORMAT_LABELS[f]}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className={buttonClass}>
                      Set format
                    </button>
                  </form>
                  <p className="mt-2 text-xs text-muted">
                    Subtracts {order.quantity} from that format&rsquo;s on-hand
                    count, once.
                  </p>
                </div>
              )}

              <div className="mt-4 border-t border-line pt-4">
                <form action={updateFulfillmentStatus} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="orderId" value={order.id} />
                  <span className="text-xs text-muted">Status:</span>
                  {FULFILLMENT_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="submit"
                      name="status"
                      value={st}
                      disabled={st === order.fulfillment_status}
                      aria-pressed={st === order.fulfillment_status}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                        st === order.fulfillment_status
                          ? STATUS_BADGE[st]
                          : "border-line text-muted hover:text-foreground"
                      }`}
                    >
                      {FULFILLMENT_LABELS[st]}
                    </button>
                  ))}
                </form>
                {order.shipped_at && (
                  <p className="mt-2 text-xs text-muted">
                    Shipped {new Date(order.shipped_at).toLocaleString()}.
                  </p>
                )}
              </div>

              <details className="mt-3 text-xs">
                <summary className="cursor-pointer text-red-400">Delete order…</summary>
                <form
                  action={deleteOrder}
                  className="mt-2 space-y-2 rounded-md border border-red-400 p-3"
                >
                  <input type="hidden" name="orderId" value={order.id} />
                  <p className="text-foreground">
                    Delete this order permanently? Meant for test orders.
                  </p>
                  <p className="text-muted">
                    {order.buyer_name || "Unknown buyer"} &middot;{" "}
                    {order.amount ? `${order.amount} ${order.currency ?? ""}` : "no amount"}{" "}
                    &middot;{" "}
                    {order.format ? FORMAT_LABELS[order.format] : "format unconfirmed"}{" "}
                    &middot; qty {order.quantity}
                  </p>
                  {order.inventory_applied && order.format && (
                    <label className="flex items-center gap-2 text-foreground">
                      <input type="checkbox" name="restock" defaultChecked />
                      Put the cop{order.quantity === 1 ? "y" : "ies"} back in
                      stock (+{order.quantity} {FORMAT_LABELS[order.format]})
                    </label>
                  )}
                  <button
                    type="submit"
                    className="rounded-full bg-red-500 px-4 py-2 text-xs font-medium text-white hover:opacity-90"
                  >
                    Delete order
                  </button>
                </form>
              </details>

              <p className="mt-3 text-[11px] text-muted">
                Via {orderSource(order)} &middot; PayPal order{" "}
                {order.paypal_order_id}
                {order.paypal_capture_id &&
                  !order.paypal_order_id.endsWith(order.paypal_capture_id) &&
                  ` · transaction ${order.paypal_capture_id}`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
