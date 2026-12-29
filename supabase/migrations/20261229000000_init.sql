create extension if not exists btree_gist;
create table admins (user_id uuid primary key references auth.users);
alter table admins enable row level security;
create table bookings (
  id uuid primary key default gen_random_uuid(),
  day date not null, start int not null, mins int not null check (mins between 1 and 1440),
  service text not null, price int not null default 0,
  name text not null default '', phone text not null default '', idea text default '', look text default '',
  proof text, status text not null default 'pending' check (status in ('pending','confirmed','cancelled','blocked')),
  created_at timestamptz not null default now(),
  exclude using gist (day with =, int4range(start,start+mins) with &&) where (status <> 'cancelled')
);
alter table bookings enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from admins where user_id = auth.uid()) $$;
create policy admin_all on bookings for all using (is_admin()) with check (is_admin());

-- unpaid holds lapse after 2 hours
create function expire_holds() returns void language sql security definer set search_path=public as
$$ update bookings set status='cancelled' where status='pending' and proof is null and created_at < now() - interval '2 hours' $$;

create function taken() returns table(day date, start int, mins int) language plpgsql security definer set search_path=public as
$$ begin perform expire_holds();
return query select b.day,b.start,b.mins from bookings b where b.status<>'cancelled' and b.day>=current_date; end $$;

create function book(p_day date, p_start int, p_mins int, p_service text, p_price int, p_name text, p_phone text, p_idea text, p_look text, p_replace uuid default null)
returns uuid language plpgsql security definer set search_path=public as
$$ declare new_id uuid; d int := extract(dow from p_day); shut int;
begin
  perform expire_holds();
  update bookings set status='cancelled' where id=p_replace and status='pending' and proof is null;
  shut := case d when 1 then 1080 when 6 then 1020 else 1020 end;
  if d=0 or p_day<=(now() at time zone 'Africa/Lagos')::date or p_day>current_date+15
     or p_start < (case d when 6 then 480 else 540 end) or p_start+p_mins>shut then raise exception 'That time is not open'; end if;
  if length(trim(p_name))=0 or length(p_name)>80 or length(p_phone)>20 or length(p_idea)>500 then raise exception 'Check your details'; end if;
  if (select count(*) from bookings where phone=p_phone and status='pending' and day>=current_date)>=2 then raise exception 'You already have bookings awaiting deposit'; end if;
  insert into bookings(day,start,mins,service,price,name,phone,idea,look)
  values(p_day,p_start,p_mins,p_service,p_price,p_name,p_phone,p_idea,p_look) returning id into new_id;
  return new_id;
end $$;

create function attach_proof(p_id uuid, p_path text) returns void language plpgsql security definer set search_path=public as
$$ begin update bookings set proof=p_path where id=p_id and status='pending';
if not found then raise exception 'This hold has expired, please book again'; end if; end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('proofs','proofs',false,5242880,array['image/jpeg','image/png','image/webp']);
create policy proof_upload on storage.objects for insert with check (bucket_id='proofs');
create policy proof_read on storage.objects for select using (bucket_id='proofs' and public.is_admin());

-- after creating her user under Authentication > Users:
-- insert into admins select id from auth.users where email='HER_EMAIL';
-- trigger deploy
