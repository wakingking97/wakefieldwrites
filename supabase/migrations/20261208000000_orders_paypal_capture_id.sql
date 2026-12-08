-- Record every PayPal sale (prompts/paypal-ipn-fallback.md, 2026-12-08).
--
-- The /book hosted button's sales never reach the REST app's webhook, so a
-- new IPN listener (/api/webhooks/paypal-ipn) records them too. A sale
-- could in principle arrive by both IPN and webhook, so both paths now
-- store the PayPal capture / transaction id here, and a unique index makes
-- the second arrival a no-op (one row, one inventory decrement).
--
--   IPN:     paypal_capture_id = txn_id,       paypal_order_id = 'ipn-' || txn_id
--   Webhook: paypal_capture_id = resource.id,  paypal_order_id = the Orders API id
--            (or 'capture-' || resource.id when the event has no order id)
--
-- Nullable: orders recorded before this migration have no capture id, and
-- Postgres unique indexes allow any number of nulls.
--
-- No RLS or grant changes: anon still has no privileges on orders, and
-- authenticated keeps table-wide SELECT only (which covers the new column).

alter table public.orders
  add column paypal_capture_id text;

alter table public.orders
  add constraint orders_paypal_capture_id_key unique (paypal_capture_id);
