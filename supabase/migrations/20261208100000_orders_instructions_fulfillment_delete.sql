-- Delivery instructions, fulfillment status, and deleting (test) orders
-- (Claude Code prompt "delivery instructions, order status, delete test
-- orders", 2026-12-08).
--
-- 1. delivery_instructions: the buyer's note from the /book button's
--    "Write specific instructions for delivery." option (or PayPal memo),
--    pulled out of raw_item so a personal inscription can't be missed.
--    extra_options: names of button options the site didn't recognise
--    (not the edition, not instructions), so /admin can say "check PayPal".
-- 2. fulfillment_status new -> packaged -> shipped, plus shipped_at, which a
--    trigger keeps in step (set on shipped, cleared when moved back). The
--    payment `status` column is untouched. Kyler (authenticated) can update
--    only these two columns, through a named policy + column-level grant.
-- 3. delete_order(): deletes an order and, optionally, puts its copies back
--    in stock, atomically. service_role only, like the other inventory
--    functions; the admin Server Action calls it after checking the session.
--    No DELETE policy or grant for authenticated.
--
-- Apply BEFORE pushing the code that uses these columns:
--   supabase db query --linked -f supabase/migrations/20261208100000_orders_instructions_fulfillment_delete.sql

-- ---------------------------------------------------------------------------
-- Columns
-- ---------------------------------------------------------------------------

alter table public.orders
  add column delivery_instructions text,
  add column extra_options text,
  add column fulfillment_status text not null default 'new'
    constraint orders_fulfillment_status_check
      check (fulfillment_status in ('new', 'packaged', 'shipped')),
  add column shipped_at timestamptz;

-- ---------------------------------------------------------------------------
-- Backfill delivery_instructions from raw_item
-- ---------------------------------------------------------------------------

-- raw_item stores IPN options as lines like
--   option_name2_1: Write specific instructions for delivery. | option_selection2_1: test
-- Same rule as buildOrderRowFromIpn: an option whose name mentions
-- instruction/inscription/delivery/note/message (and isn't a format/edition
-- option), with a non-blank value. Several matches are joined by newlines.
update public.orders o
set delivery_instructions = sub.instructions
from (
  select orders.id, string_agg(btrim(m[2]), E'\n') as instructions
  from public.orders,
       regexp_matches(
         raw_item,
         'option_name[0-9_]+: ([^\n|]*) \| option_selection[0-9_]+: ([^\n]*)',
         'g'
       ) as m
  where m[1] ~* '(instruction|inscription|delivery|note|message)'
    and m[1] !~* '(format|edition)'
    and btrim(m[2]) <> ''
  group by orders.id
) sub
where o.id = sub.id
  and o.delivery_instructions is null;

-- ---------------------------------------------------------------------------
-- shipped_at follows fulfillment_status
-- ---------------------------------------------------------------------------

create function public.orders_sync_shipped_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.fulfillment_status = 'shipped' then
    -- Keep the original ship time if it was already shipped.
    if tg_op = 'UPDATE' and old.fulfillment_status = 'shipped' and old.shipped_at is not null then
      new.shipped_at := old.shipped_at;
    else
      new.shipped_at := now();
    end if;
  else
    new.shipped_at := null;
  end if;
  return new;
end;
$$;

create trigger orders_sync_shipped_at
before insert or update of fulfillment_status, shipped_at on public.orders
for each row execute function public.orders_sync_shipped_at();

-- ---------------------------------------------------------------------------
-- Kyler can change fulfillment status (and nothing else on orders)
-- ---------------------------------------------------------------------------

create policy "Admin can update order fulfillment status"
on public.orders for update
to authenticated
using (true)
with check (true);

-- The policy allows the row; the column grant limits it to these two.
grant update (fulfillment_status, shipped_at) on public.orders to authenticated;

-- ---------------------------------------------------------------------------
-- Atomic delete (+ optional restock)
-- ---------------------------------------------------------------------------

-- Deletes the order. If p_restock and the order's quantity had been taken
-- off inventory, adds it back to that format's on-hand count in the same
-- transaction. Raises (rolling back the delete too) if the inventory row is
-- missing. Returns null if there was no such order, else
-- {format, quantity, restocked, on_hand}.
create function public.delete_order(p_order_id bigint, p_restock boolean)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_order orders%rowtype;
  v_on_hand integer;
begin
  delete from orders where id = p_order_id returning * into v_order;

  if not found then
    return null;
  end if;

  if p_restock and v_order.inventory_applied and v_order.format is not null then
    update inventory
    set signed_copies_on_hand = signed_copies_on_hand + v_order.quantity,
        updated_at = now()
    where format = v_order.format
    returning signed_copies_on_hand into v_on_hand;

    if not found then
      raise exception 'No inventory row for format %', v_order.format;
    end if;
  end if;

  return jsonb_build_object(
    'format', v_order.format,
    'quantity', v_order.quantity,
    'restocked', v_on_hand is not null,
    'on_hand', v_on_hand
  );
end;
$$;

revoke all on function public.delete_order(bigint, boolean) from public, anon, authenticated;
grant execute on function public.delete_order(bigint, boolean) to service_role;
