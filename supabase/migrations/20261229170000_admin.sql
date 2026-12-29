-- Everything the salon can edit from the admin page.
create table site (id int primary key default 1 check (id = 1), content jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table site enable row level security;
create policy site_read on site for select using (true);
create policy site_write on site for all using (is_admin()) with check (is_admin());
insert into site(id) values (1);

-- the last 30 published versions, so a mistake can be undone
create table site_history (id bigint generated always as identity primary key, content jsonb not null, saved_at timestamptz not null default now());
alter table site_history enable row level security;
create policy history_read on site_history for select using (is_admin());
create function keep_history() returns trigger language plpgsql security definer set search_path=public as
$$ begin
  if old.content is distinct from new.content then
    insert into site_history(content) values (old.content);
    delete from site_history where id not in (select id from site_history order by id desc limit 30);
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger site_history before update on site for each row execute function keep_history();

-- services: everything shown on the price list
alter table services add column id uuid not null default gen_random_uuid() unique,
  add column grp text not null default '', add column note text not null default '', add column photo text not null default '',
  add column pos int not null default 0, add column active boolean not null default true,
  add column deposit int check (deposit >= 0), add column builder boolean not null default false;
update services s set grp=v.grp, note=v.note, photo=v.photo, pos=v.pos, builder=v.builder from (values
 ('Acrylic nails','Acrylic full set','Designs, charms and 3D work are extra','/img/w1.jpg',1,true),
 ('Acrylic toes','Acrylic full set','','/img/w4.jpg',2,false),
 ('Acrylic press-on','Acrylic full set','','/img/w2.jpg',3,false),
 ('Gel X nails','Gel X sets','','/img/w5.jpg',4,true),
 ('Gel X press-on nails','Gel X sets','Length and add-ons are extra','/img/w6.jpg',5,false),
 ('Gel X toes, with extensions','Gel X sets','','/img/w4.jpg',6,false),
 ('Gel X toes, without extensions','Gel X sets','','/img/w4.jpg',7,false),
 ('BIAB nails','BIAB','','/img/w7.jpg',8,true),
 ('Basic manicure for men','Manicure','','/img/wall.jpg',9,false)) v(name,grp,note,photo,pos,builder) where s.name=v.name;
create policy services_read on services for select using (active);

-- bookings: private notes, agreed deposit, and what happened on the day
alter table bookings add column note text not null default '', add column deposit int not null default 0, add column source text not null default 'online';
alter table bookings drop constraint bookings_status_check;
alter table bookings add constraint bookings_status_check check (status in ('pending','confirmed','completed','no_show','cancelled','blocked'));

create or replace function expire_holds() returns void language sql security definer set search_path=public as
$$ update bookings set status='cancelled' where status='pending' and proof is null and source='online'
   and created_at < now() - make_interval(mins => (60*coalesce((select (content#>>'{booking,hold}')::numeric from site where id=1),2))::int) $$;

-- opening hours, how far ahead people can book, and the deposit now come from the site settings
create or replace function book(p_day date, p_start int, p_mins int, p_service text, p_price int, p_name text, p_phone text, p_idea text, p_look text, p_replace uuid default null)
returns uuid language plpgsql security definer set search_path=public as
$$ declare new_id uuid; s services; cfg jsonb; h jsonb; today date := (now() at time zone 'Africa/Lagos')::date;
begin
  select * into s from services where name=p_service and active;
  if not found then raise exception 'Pick a service from the list'; end if;
  select content->'booking' into cfg from site where id=1;
  h := coalesce(cfg->'hours','[null,[9,18],[9,17],[9,17],[9,17],[9,17],[8,17]]'::jsonb) -> extract(dow from p_day)::int;
  perform expire_holds();
  update bookings set status='cancelled' where id=p_replace and status='pending' and proof is null;
  if h is null or jsonb_typeof(h)<>'array' or p_day<=today or p_day>today+coalesce((cfg->>'days')::int,14)
     or p_start < (h->>0)::numeric*60 or p_start+s.mins > (h->>1)::numeric*60 then raise exception 'That time is not open'; end if;
  if length(trim(p_name))=0 or length(p_name)>80 or length(p_phone)>20 or length(p_idea)>500 or length(p_look)>60 then raise exception 'Check your details'; end if;
  if (select count(*) from bookings where phone=p_phone and status='pending' and day>=current_date)>=2 then raise exception 'You already have bookings awaiting deposit'; end if;
  insert into bookings(day,start,mins,service,price,deposit,name,phone,idea,look)
  values(p_day,p_start,s.mins,s.name,s.price,coalesce(s.deposit,least(coalesce((cfg->>'deposit')::int,3000),s.price)),trim(p_name),p_phone,p_idea,p_look) returning id into new_id;
  return new_id;
end $$;

-- photos uploaded from the admin page
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('site','site',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy site_photo_add on storage.objects for insert with check (bucket_id='site' and public.is_admin());
create policy site_photo_see on storage.objects for select using (bucket_id='site' and public.is_admin());
create policy site_photo_remove on storage.objects for delete using (bucket_id='site' and public.is_admin());
