-- The browser used to send the price and duration, so they could be faked.
-- Now book() looks both up here. When a price changes, change it here and in src/data.js.
create table services (name text primary key, price int not null check (price > 0), mins int not null check (mins between 1 and 1440));
alter table services enable row level security;
create policy admin_services on services for all using (is_admin()) with check (is_admin());
insert into services(name,price,mins) values
('Acrylic nails',10000,120),('Acrylic toes',8000,90),('Acrylic press-on',10000,120),
('Gel X nails',8000,120),('Gel X press-on nails',7000,120),('Gel X toes, with extensions',4000,40),('Gel X toes, without extensions',2000,30),
('BIAB nails',12000,100),('Basic manicure for men',5000,60);

-- same arguments as before, so the site works before and after this runs; p_mins and p_price are ignored
create or replace function book(p_day date, p_start int, p_mins int, p_service text, p_price int, p_name text, p_phone text, p_idea text, p_look text, p_replace uuid default null)
returns uuid language plpgsql security definer set search_path=public as
$$ declare new_id uuid; d int := extract(dow from p_day); shut int; s services;
begin
  select * into s from services where name=p_service;
  if not found then raise exception 'Pick a service from the list'; end if;
  perform expire_holds();
  update bookings set status='cancelled' where id=p_replace and status='pending' and proof is null;
  shut := case d when 1 then 1080 else 1020 end;
  if d=0 or p_day<=(now() at time zone 'Africa/Lagos')::date or p_day>current_date+15
     or p_start < (case d when 6 then 480 else 540 end) or p_start+s.mins>shut then raise exception 'That time is not open'; end if;
  if length(trim(p_name))=0 or length(p_name)>80 or length(p_phone)>20 or length(p_idea)>500 then raise exception 'Check your details'; end if;
  if (select count(*) from bookings where phone=p_phone and status='pending' and day>=current_date)>=2 then raise exception 'You already have bookings awaiting deposit'; end if;
  insert into bookings(day,start,mins,service,price,name,phone,idea,look)
  values(p_day,p_start,s.mins,s.name,s.price,p_name,p_phone,p_idea,p_look) returning id into new_id;
  return new_id;
end $$;
