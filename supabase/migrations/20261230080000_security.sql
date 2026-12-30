-- Safer sign-in, uploads and rate limits. Safe to run more than once.

-- 1. Two-step login. Once an admin has added an authenticator app, the password alone is not enough.
create or replace function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins where user_id = auth.uid())
  and (coalesce(auth.jwt()->>'aal','')='aal2' or not exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified')) $$;

-- 2. Rate limits. Visitors are stored as a one-way code, never as an address, and forgotten after a day.
create table if not exists rate_hits (key text not null, at timestamptz not null default now());
create index if not exists rate_hits_key on rate_hits(key,at);
create index if not exists rate_hits_at on rate_hits(at);
alter table rate_hits enable row level security;
revoke all on rate_hits from anon, authenticated;
create table if not exists rate_salt (id int primary key default 1 check (id=1), salt text not null default gen_random_uuid()::text);
alter table rate_salt enable row level security;
revoke all on rate_salt from anon, authenticated;
insert into rate_salt(id) values (1) on conflict do nothing;

-- counts one use and says whether it is still within the limit
create or replace function allow_hit(p_key text, p_max int, p_secs int) returns boolean language plpgsql security definer set search_path=public as
$$ declare k text;
begin
  select md5(salt||p_key) into k from rate_salt where id=1;
  perform pg_advisory_xact_lock(hashtext(k));
  delete from rate_hits where at < now()-interval '1 day';
  if (select count(*) from rate_hits where key=k and at > now()-make_interval(secs=>p_secs)) >= p_max then return false; end if;
  insert into rate_hits(key) values (k);
  return true;
end $$;
revoke all on function allow_hit(text,int,int) from public, anon, authenticated;
grant execute on function allow_hit(text,int,int) to service_role;

-- online bookings: per phone, per connection, and for the whole site.
-- Phone networks share one connection between many people, so that limit is generous.
create or replace function limit_bookings() returns trigger language plpgsql security definer set search_path=public as
$$ declare h json; ip text; ph text := right(regexp_replace(coalesce(new.phone,''),'\D','','g'),10);
begin
  if new.source<>'online' then return new; end if;
  if length(ph)<10 then raise exception 'Check your phone number'; end if;
  if (select count(*) from bookings where status='pending' and source='online' and day>=current_date and right(regexp_replace(phone,'\D','','g'),10)=ph)>=2 then
    raise exception 'You already have bookings awaiting deposit'; end if;
  h := nullif(current_setting('request.headers',true),'')::json;
  ip := coalesce(h->>'cf-connecting-ip', trim(split_part(h->>'x-forwarded-for',',',1)));
  if not allow_hit('book-phone:'||ph,6,86400) or (coalesce(ip,'')<>'' and not allow_hit('book-ip:'||ip,8,3600)) or not allow_hit('book-all',30,3600) then
    raise exception 'Too many bookings in a short time. Please try again later, or message us on WhatsApp.'; end if;
  return new;
end $$;
revoke all on function limit_bookings() from public, anon, authenticated;
drop trigger if exists booking_limit on bookings;
create trigger booking_limit before insert on bookings for each row execute function limit_bookings();

-- 3. Uploads. A payment screenshot must belong to a booking that is waiting for one.
create or replace function proof_ok(p_name text) returns boolean language plpgsql volatile security definer set search_path=public as
$$ begin
  if p_name !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}-[0-9]{13}$' then return false; end if;
  return exists(select 1 from bookings where id=left(p_name,36)::uuid and status='pending')
    and (select count(*) from storage.objects where bucket_id='proofs' and name like left(p_name,36)||'-%')<5;
end $$;
drop policy if exists proof_upload on storage.objects;
create policy proof_upload on storage.objects for insert with check (bucket_id='proofs' and public.proof_ok(name));

create or replace function attach_proof(p_id uuid, p_path text) returns void language plpgsql security definer set search_path=public as
$$ begin
  if p_path is null or left(p_path,37)<>p_id::text||'-' or not exists(select 1 from storage.objects where bucket_id='proofs' and name=p_path) then raise exception 'Please upload the screenshot again'; end if;
  update bookings set proof=p_path where id=p_id and status='pending';
  if not found then raise exception 'This hold has expired, please book again'; end if;
end $$;

-- pictures come before a booking exists, so they get a site-wide hourly limit
create or replace function idea_ok(p_name text) returns boolean language sql volatile security definer set search_path=public as
$$ select p_name ~ '^[0-9a-f-]{36}\.jpg$' and (select count(*) from storage.objects where bucket_id='ideas' and created_at > now()-interval '1 hour')<120 $$;
drop policy if exists idea_add on storage.objects;
create policy idea_add on storage.objects for insert with check (bucket_id='ideas' and public.idea_ok(name));

-- 4. Nobody needs to call these from a browser
revoke all on function keep_history(), send_alert() from public, anon, authenticated;
revoke all on function design_extras(jsonb) from public, anon, authenticated;
