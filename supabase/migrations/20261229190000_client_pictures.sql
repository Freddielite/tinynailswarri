-- Clients can add up to three pictures of what they want. Only the salon can open them.
alter table bookings add column pictures text[] not null default '{}';
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('ideas','ideas',false,3145728,array['image/jpeg']);
create policy idea_add on storage.objects for insert with check (bucket_id='ideas' and name ~ '^[0-9a-f-]{36}\.jpg$');
create policy idea_see on storage.objects for select using (bucket_id='ideas' and public.is_admin());
create policy idea_remove on storage.objects for delete using (bucket_id='ideas' and public.is_admin());

drop function book(date,int,int,text,int,text,text,text,text,uuid,jsonb);
create function book(p_day date, p_start int, p_mins int, p_service text, p_price int, p_name text, p_phone text, p_idea text, p_look text, p_replace uuid default null, p_design jsonb default null, p_pictures text[] default '{}')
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
  if coalesce(cardinality(p_pictures),0)>3 or exists(select 1 from unnest(p_pictures) x where x is null or x !~ '^[0-9a-f-]{36}\.jpg$') then raise exception 'Check your pictures'; end if;
  if (select count(*) from bookings where phone=p_phone and status='pending' and day>=current_date)>=2 then raise exception 'You already have bookings awaiting deposit'; end if;
  if s.builder then more := design_extras(p_design); end if;
  insert into bookings(day,start,mins,service,price,extras,deposit,name,phone,idea,look,design,pictures)
  values(p_day,p_start,s.mins,s.name,s.price+more,more,coalesce(s.deposit,least(coalesce((cfg->>'deposit')::int,3000),s.price)),trim(p_name),p_phone,p_idea,p_look,p_design,coalesce(p_pictures,'{}')) returning id into new_id;
  return new_id;
end $$;
