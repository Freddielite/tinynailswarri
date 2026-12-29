-- 1. Live prices: the design is saved with the booking and the database works out the extras.
alter table bookings add column design jsonb, add column extras int not null default 0,
  add column paid int not null default 0, add column paid_at timestamptz, add column pay_started timestamptz;

-- what a design adds to the starting price, for both hands; prices come from the admin page
create function design_extras(p jsonb) returns int language plpgsql stable security definer set search_path=public as
$$ declare x jsonb; n jsonb; total int := 0;
begin
  if p is null or jsonb_typeof(p->'nails') is distinct from 'array' then return 0; end if;
  select content#>'{builder,extras}' into x from site where id=1;
  if x is null then return 0; end if;
  total := coalesce((x->'lengths'->>(p->>'len'))::int,0) + coalesce((x->'finishes'->>(p->>'finish'))::int,0);
  for n in select * from jsonb_array_elements(p->'nails') loop total := total + 2*coalesce((x->'designs'->>(n->>'design'))::int,0); end loop;
  return greatest(0,least(total,1000000));
end $$;

drop function book(date,int,int,text,int,text,text,text,text,uuid);
create function book(p_day date, p_start int, p_mins int, p_service text, p_price int, p_name text, p_phone text, p_idea text, p_look text, p_replace uuid default null, p_design jsonb default null)
returns uuid language plpgsql security definer set search_path=public as
$$ declare new_id uuid; s services; cfg jsonb; h jsonb; more int := 0; today date := (now() at time zone 'Africa/Lagos')::date;
begin
  select * into s from services where name=p_service and active;
  if not found then raise exception 'Pick a service from the list'; end if;
  select content->'booking' into cfg from site where id=1;
  h := coalesce(cfg->'hours','[null,[9,18],[9,17],[9,17],[9,17],[9,17],[8,17]]'::jsonb) -> extract(dow from p_day)::int;
  perform expire_holds();
  update bookings set status='cancelled' where id=p_replace and status='pending' and proof is null and paid=0;
  if h is null or jsonb_typeof(h)<>'array' or p_day<=today or p_day>today+coalesce((cfg->>'days')::int,14)
     or p_start < (h->>0)::numeric*60 or p_start+s.mins > (h->>1)::numeric*60 then raise exception 'That time is not open'; end if;
  if length(trim(p_name))=0 or length(p_name)>80 or length(p_phone)>20 or length(p_idea)>500 or length(p_look)>60 then raise exception 'Check your details'; end if;
  if p_design is not null and (length(p_design::text)>2000 or jsonb_typeof(p_design->'nails') is distinct from 'array' or jsonb_array_length(p_design->'nails')<>5) then raise exception 'Check your design'; end if;
  if (select count(*) from bookings where phone=p_phone and status='pending' and day>=current_date)>=2 then raise exception 'You already have bookings awaiting deposit'; end if;
  if s.builder then more := design_extras(p_design); end if;
  insert into bookings(day,start,mins,service,price,extras,deposit,name,phone,idea,look,design)
  values(p_day,p_start,s.mins,s.name,s.price+more,more,coalesce(s.deposit,least(coalesce((cfg->>'deposit')::int,3000),s.price)),trim(p_name),p_phone,p_idea,p_look,p_design) returning id into new_id;
  return new_id;
end $$;

-- 2. Online deposits. Only the server (with the secret key) may use these.
create table payments (ref text primary key, booking uuid not null references bookings on delete cascade, amount int not null, paid_at timestamptz, created_at timestamptz not null default now());
alter table payments enable row level security;
create policy payments_read on payments for select using (is_admin());

-- a client on the payment page keeps the slot for at least 30 minutes
create or replace function expire_holds() returns void language sql security definer set search_path=public as
$$ update bookings set status='cancelled' where status='pending' and proof is null and paid=0 and source='online'
   and created_at < now() - make_interval(mins => (60*coalesce((select (content#>>'{booking,hold}')::numeric from site where id=1),2))::int)
   and coalesce(pay_started,'-infinity') < now() - interval '30 minutes' $$;

-- counts each payment once; if the slot went to someone else meanwhile the money is still recorded
create function mark_paid(p_ref text, p_amount int) returns text language plpgsql security definer set search_path=public as
$$ declare b bookings; pay payments;
begin
  select * into pay from payments where ref=p_ref for update;
  if not found then return 'unknown'; end if;
  select * into b from bookings where id=pay.booking for update;
  if pay.paid_at is not null then return case when b.status in ('confirmed','completed') then 'confirmed' else 'check' end; end if;
  if p_amount < pay.amount then return 'short'; end if;
  update payments set paid_at=now() where ref=p_ref;
  update bookings set paid=paid+p_amount, paid_at=now() where id=b.id;
  if b.status in ('pending','cancelled') then
    begin update bookings set status='confirmed' where id=b.id; exception when exclusion_violation then return 'check'; end;
  end if;
  return 'confirmed';
end $$;
revoke all on function mark_paid(text,int) from public, anon, authenticated;
grant execute on function mark_paid(text,int) to service_role;

-- 3. Email alerts. The database calls the website, so an alert goes out even if the client closes the page.
create table private_settings (id int primary key default 1 check (id=1), alert_email text not null default '', site_url text not null default 'https://tinynailswarri.vercel.app');
alter table private_settings enable row level security;
create policy private_admin on private_settings for all using (is_admin()) with check (is_admin());
insert into private_settings(id) values (1);
create table alerts (booking uuid not null references bookings on delete cascade, kind text not null, sent_at timestamptz, error text, created_at timestamptz not null default now(), primary key (booking, kind));
alter table alerts enable row level security;
create policy alerts_read on alerts for select using (is_admin());
create extension if not exists pg_net;
create function send_alert() returns trigger language plpgsql security definer set search_path=public as
$$ declare k text; u text;
begin
  if new.source<>'online' then return null; end if;
  k := case when tg_op='INSERT' then 'booking' when new.paid>old.paid then 'paid' when new.proof is not null and old.proof is null then 'proof' end;
  if k is null then return null; end if;
  -- a problem with email must never stop a booking
  begin
    select site_url into u from private_settings where id=1;
    perform net.http_post(url := u||'/api/alert', body := jsonb_build_object('id',new.id,'kind',k), headers := '{"content-type":"application/json"}'::jsonb);
  exception when others then null; end;
  return null;
end $$;
create trigger booking_alert after insert or update of proof, paid on bookings for each row execute function send_alert();
grant select on payments, alerts to authenticated;
grant select, update on private_settings to authenticated;
grant all on payments, alerts, private_settings to service_role;
