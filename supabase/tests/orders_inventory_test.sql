-- Database tests for orders/inventory (20261102000000_orders_safety_three_formats).
-- Safe to run against the live project: everything happens inside one
-- transaction that is rolled back at the end, so no test rows survive.
--
--   supabase db query --linked -f supabase/tests/orders_inventory_test.sql
--
-- Any failed check raises an exception, so the run errors out. A clean run
-- ends by selecting 'ALL PASSED'.

begin;

-- Start from known counts so the assertions don't depend on live stock.
update inventory set signed_copies_on_hand = 10 where format = 'paperback';
update inventory set signed_copies_on_hand = 5 where format = 'hardcover_laminate';
update inventory set signed_copies_on_hand = 1 where format = 'hardcover_sleeve';

do $$
declare
  v_id bigint;
  v_dup bigint;
  v_result integer;
  v_count integer;
  v_order orders%rowtype;
begin
  -- 1. Known format: records and decrements once.
  insert into orders (paypal_order_id, format, quantity, raw_item)
  values ('TEST-KNOWN', 'paperback', 1, 'name: Paperback')
  returning id into v_id;
  v_result := apply_order_inventory(v_id);
  if v_result is distinct from 9 then
    raise exception 'FAIL known format: expected 9 on hand, got %', v_result;
  end if;
  select * into v_order from orders where id = v_id;
  if not v_order.inventory_applied or v_order.shortfall <> 0 then
    raise exception 'FAIL known format: applied/shortfall wrong';
  end if;

  -- 2. Duplicate retry: same PayPal order id inserts nothing, and applying
  --    the original order again changes nothing.
  insert into orders (paypal_order_id, format, quantity)
  values ('TEST-KNOWN', 'paperback', 1)
  on conflict (paypal_order_id) do nothing
  returning id into v_dup;
  if v_dup is not null then
    raise exception 'FAIL duplicate: second insert was not ignored';
  end if;
  if apply_order_inventory(v_id) is not null then
    raise exception 'FAIL duplicate: order applied twice';
  end if;
  select signed_copies_on_hand into v_count from inventory where format = 'paperback';
  if v_count <> 9 then
    raise exception 'FAIL duplicate: paperback is %, expected 9', v_count;
  end if;

  -- 3. Unknown format: recorded with format null, no decrement.
  insert into orders (paypal_order_id, format, quantity, raw_item)
  values ('TEST-UNKNOWN', null, 1, 'name: Signed copy')
  returning id into v_id;
  if apply_order_inventory(v_id) is not null then
    raise exception 'FAIL unknown format: inventory was applied';
  end if;
  select sum(signed_copies_on_hand) into v_count from inventory;
  if v_count <> 9 + 5 + 1 then
    raise exception 'FAIL unknown format: inventory changed (total %)', v_count;
  end if;

  -- 4. Manual format fix on the flagged order: decrements exactly once.
  v_result := set_order_format(v_id, 'hardcover_laminate');
  if v_result is distinct from 4 then
    raise exception 'FAIL manual fix: expected 4 laminate on hand, got %', v_result;
  end if;
  if set_order_format(v_id, 'hardcover_laminate') is not null
     or set_order_format(v_id, 'paperback') is not null
     or apply_order_inventory(v_id) is not null then
    raise exception 'FAIL manual fix: second fix was allowed';
  end if;
  select signed_copies_on_hand into v_count from inventory where format = 'hardcover_laminate';
  if v_count <> 4 then
    raise exception 'FAIL manual fix: laminate is %, expected 4', v_count;
  end if;
  select signed_copies_on_hand into v_count from inventory where format = 'paperback';
  if v_count <> 9 then
    raise exception 'FAIL manual fix: paperback changed to %', v_count;
  end if;
  select * into v_order from orders where id = v_id;
  if v_order.format_set_manually_at is null then
    raise exception 'FAIL manual fix: format_set_manually_at not set';
  end if;

  -- 5. Stock below zero: recorded, count goes negative, shortfall stored.
  insert into orders (paypal_order_id, format, quantity)
  values ('TEST-OVERSOLD', 'hardcover_sleeve', 3)
  returning id into v_id;
  v_result := apply_order_inventory(v_id);
  if v_result is distinct from -2 then
    raise exception 'FAIL oversold: expected -2 on hand, got %', v_result;
  end if;
  select * into v_order from orders where id = v_id;
  if v_order.shortfall <> 2 or not v_order.inventory_applied then
    raise exception 'FAIL oversold: shortfall % (expected 2)', v_order.shortfall;
  end if;

  -- 6. Capture id (20261208000000): the same sale arriving by IPN and by the
  --    webhook hits the unique paypal_capture_id, so it's one row. Several
  --    orders without a capture id (pre-IPN rows) are fine.
  insert into orders (paypal_order_id, paypal_capture_id, format, quantity)
  values ('TEST-WEBHOOK-ORDER', 'TEST-CAP-1', 'paperback', 1);
  begin
    insert into orders (paypal_order_id, paypal_capture_id, format, quantity)
    values ('ipn-TEST-CAP-1', 'TEST-CAP-1', 'paperback', 1);
    raise exception 'FAIL capture id: same capture recorded twice';
  exception when unique_violation then null;
  end;
  insert into orders (paypal_order_id, format) values ('TEST-NOCAP-1', 'paperback');
  insert into orders (paypal_order_id, format) values ('TEST-NOCAP-2', 'paperback');

  -- 7. Format check constraint still rejects the old two-value format.
  begin
    insert into orders (paypal_order_id, format) values ('TEST-OLD', 'hardcover');
    raise exception 'FAIL constraint: old ''hardcover'' format accepted';
  exception when check_violation then null;
  end;
end $$;

-- RLS / grants ---------------------------------------------------------------

do $$
begin
  -- anon: no read or write on either table.
  begin
    set local role anon;
    perform 1 from orders;
    raise exception 'FAIL rls: anon could read orders';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role anon;
    perform 1 from inventory;
    raise exception 'FAIL rls: anon could read inventory';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role anon;
    insert into orders (paypal_order_id, format) values ('TEST-ANON', 'paperback');
    raise exception 'FAIL rls: anon could insert orders';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role anon;
    update inventory set signed_copies_on_hand = 99;
    raise exception 'FAIL rls: anon could update inventory';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role anon;
    perform apply_order_inventory(1);
    raise exception 'FAIL rls: anon could call apply_order_inventory';
  exception when insufficient_privilege then null;
  end;

  -- authenticated: can read both and update inventory counts, nothing else.
  begin
    set local role authenticated;
    insert into orders (paypal_order_id, format) values ('TEST-AUTH', 'paperback');
    raise exception 'FAIL rls: authenticated could insert orders';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role authenticated;
    update orders set format = 'paperback';
    raise exception 'FAIL rls: authenticated could update orders';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role authenticated;
    delete from orders;
    raise exception 'FAIL rls: authenticated could delete orders';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role authenticated;
    insert into inventory (format) values ('paperback');
    raise exception 'FAIL rls: authenticated could insert inventory';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role authenticated;
    delete from inventory;
    raise exception 'FAIL rls: authenticated could delete inventory';
  exception when insufficient_privilege then null;
  end;
  begin
    set local role authenticated;
    perform set_order_format(1, 'paperback');
    raise exception 'FAIL rls: authenticated could call set_order_format';
  exception when insufficient_privilege then null;
  end;
end $$;

set local role authenticated;
do $$
declare
  v_rows integer;
begin
  perform 1 from orders limit 1;
  update inventory set signed_copies_on_hand = 7, updated_at = now()
  where format = 'paperback';
  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'FAIL rls: authenticated inventory update hit % rows', v_rows;
  end if;
end $$;
reset role;

-- Delivery instructions, fulfillment status, delete (20261208100000) ---------

-- Backfill: the same statement the migration ran, re-run on fresh test rows
-- (raw_item exactly as the first real IPN stored it).
insert into orders (paypal_order_id, format, raw_item) values
  ('TEST-BACKFILL', 'paperback',
   E'item_name1: Supporting the Author\nitem_number1: \noption_name2_1: Write specific instructions for delivery. | option_selection2_1: test\noption_name1_1: Pulling the Thread - Signed | option_selection1_1: Paperback\ncustom: '),
  ('TEST-BACKFILL-NONE', 'paperback',
   E'item_name: Signed Copy\noption_name1: Format | option_selection1: Paperback - $25.00 USD'),
  ('TEST-BACKFILL-BLANK', 'paperback',
   E'option_name1: Gift note | option_selection1:  ');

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

do $$
declare
  v_id bigint;
  v_order orders%rowtype;
  v_result jsonb;
  v_count integer;
begin
  select * into v_order from orders where paypal_order_id = 'TEST-BACKFILL';
  if v_order.delivery_instructions is distinct from 'test' then
    raise exception 'FAIL backfill: got %', v_order.delivery_instructions;
  end if;
  select * into v_order from orders where paypal_order_id = 'TEST-BACKFILL-NONE';
  if v_order.delivery_instructions is not null then
    raise exception 'FAIL backfill: format option taken as instructions';
  end if;
  select * into v_order from orders where paypal_order_id = 'TEST-BACKFILL-BLANK';
  if v_order.delivery_instructions is not null then
    raise exception 'FAIL backfill: blank note saved';
  end if;

  -- New orders default to 'new' with no shipped_at; bad values rejected.
  insert into orders (paypal_order_id, format) values ('TEST-STATUS', 'paperback')
  returning * into v_order;
  if v_order.fulfillment_status <> 'new' or v_order.shipped_at is not null then
    raise exception 'FAIL status: default is % / %', v_order.fulfillment_status, v_order.shipped_at;
  end if;
  begin
    update orders set fulfillment_status = 'lost' where id = v_order.id;
    raise exception 'FAIL status: bad value accepted';
  exception when check_violation then null;
  end;

  -- Delete with restock: copy goes back.
  update inventory set signed_copies_on_hand = 10 where format = 'paperback';
  insert into orders (paypal_order_id, format, quantity) values ('TEST-DEL-RESTOCK', 'paperback', 2)
  returning id into v_id;
  perform apply_order_inventory(v_id);
  v_result := delete_order(v_id, true);
  select signed_copies_on_hand into v_count from inventory where format = 'paperback';
  if v_count <> 10 or not (v_result->>'restocked')::boolean or exists (select 1 from orders where id = v_id) then
    raise exception 'FAIL delete+restock: on hand %, result %', v_count, v_result;
  end if;

  -- Delete without restock: stock stays down.
  insert into orders (paypal_order_id, format, quantity) values ('TEST-DEL-KEEP', 'paperback', 1)
  returning id into v_id;
  perform apply_order_inventory(v_id);
  v_result := delete_order(v_id, false);
  select signed_copies_on_hand into v_count from inventory where format = 'paperback';
  if v_count <> 9 or (v_result->>'restocked')::boolean or exists (select 1 from orders where id = v_id) then
    raise exception 'FAIL delete no restock: on hand %, result %', v_count, v_result;
  end if;

  -- Restock asked for but inventory never applied (unconfirmed): no change.
  insert into orders (paypal_order_id, format, quantity) values ('TEST-DEL-UNAPPLIED', null, 1)
  returning id into v_id;
  v_result := delete_order(v_id, true);
  select signed_copies_on_hand into v_count from inventory where format = 'paperback';
  if v_count <> 9 or (v_result->>'restocked')::boolean then
    raise exception 'FAIL delete unapplied: on hand %, result %', v_count, v_result;
  end if;

  -- Missing order: null.
  if delete_order(-1, true) is not null then
    raise exception 'FAIL delete missing: expected null';
  end if;

  -- Atomic: restock fails (inventory row gone) -> the delete is rolled back.
  insert into orders (paypal_order_id, format, quantity) values ('TEST-DEL-ATOMIC', 'hardcover_sleeve', 1)
  returning id into v_id;
  perform apply_order_inventory(v_id);
  begin
    -- Inner block = savepoint: the inventory delete and delete_order both
    -- roll back when delete_order raises.
    delete from inventory where format = 'hardcover_sleeve';
    perform delete_order(v_id, true);
    raise exception 'FAIL atomic: delete_order did not raise';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
  if not exists (select 1 from orders where id = v_id) then
    raise exception 'FAIL atomic: order deleted although restock failed';
  end if;
end $$;

-- Status as Kyler (authenticated): shipped sets shipped_at, back clears it.
set local role authenticated;
do $$
declare
  v_order orders%rowtype;
  v_first timestamptz;
begin
  update orders set fulfillment_status = 'shipped' where paypal_order_id = 'TEST-STATUS'
  returning * into v_order;
  if v_order.shipped_at is null then
    raise exception 'FAIL status: shipped_at not set on shipped';
  end if;
  v_first := v_order.shipped_at;
  -- Can't backdate or forge shipped_at: the trigger owns it.
  update orders set shipped_at = '2000-01-01' where paypal_order_id = 'TEST-STATUS'
  returning * into v_order;
  if v_order.shipped_at is distinct from v_first then
    raise exception 'FAIL status: shipped_at overwritten to %', v_order.shipped_at;
  end if;
  update orders set fulfillment_status = 'packaged' where paypal_order_id = 'TEST-STATUS'
  returning * into v_order;
  if v_order.shipped_at is not null then
    raise exception 'FAIL status: shipped_at not cleared on packaged';
  end if;
  update orders set fulfillment_status = 'new' where paypal_order_id = 'TEST-STATUS'
  returning * into v_order;
  if v_order.fulfillment_status <> 'new' or v_order.shipped_at is not null then
    raise exception 'FAIL status: back to new failed';
  end if;

  -- Only those two columns.
  begin
    update orders set delivery_instructions = 'x';
    raise exception 'FAIL rls: authenticated could update delivery_instructions';
  exception when insufficient_privilege then null;
  end;
  begin
    update orders set inventory_applied = false;
    raise exception 'FAIL rls: authenticated could update inventory_applied';
  exception when insufficient_privilege then null;
  end;
  begin
    perform delete_order(1, true);
    raise exception 'FAIL rls: authenticated could call delete_order';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from orders;
    raise exception 'FAIL rls: authenticated could delete orders directly';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role anon;
do $$
begin
  begin
    update orders set fulfillment_status = 'shipped';
    raise exception 'FAIL rls: anon could update fulfillment_status';
  exception when insufficient_privilege then null;
  end;
  begin
    perform delete_order(1, true);
    raise exception 'FAIL rls: anon could call delete_order';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

select 'ALL PASSED' as result;

rollback;
