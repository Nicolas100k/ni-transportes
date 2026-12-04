-- NI Transportes: schema inicial. Execute no SQL Editor do Supabase.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'passenger' check (role in ('passenger','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  protocol text unique not null,
  passenger_name text not null check (char_length(passenger_name) between 2 and 120),
  phone text not null check (char_length(phone) between 8 and 25),
  service_type text not null check (service_type in ('Aeroporto','Viagem particular','Evento','Viagem intermunicipal','Outro')),
  origin text not null check (char_length(origin) between 3 and 240),
  destination text not null check (char_length(destination) between 3 and 240),
  travel_date date not null,
  travel_time time not null,
  passengers smallint not null default 1 check (passengers between 1 and 4),
  bags text not null default 'Não informado' check (bags in ('Não informado','Nenhuma','1','2','3 ou mais')),
  notes text check (notes is null or char_length(notes) <= 1500),
  status text not null default 'pending' check (status in ('pending','approved','in_progress','completed','cancelled')),
  admin_notes text check (admin_notes is null or char_length(admin_notes) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_created_at_idx on public.bookings(created_at desc);
create index if not exists bookings_status_idx on public.bookings(status);

create or replace function public.make_booking_protocol()
returns trigger language plpgsql as $$
begin
  if new.protocol is null or new.protocol = '' then
    new.protocol := 'NI-' || upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 8));
  end if;
  return new;
end; $$;

drop trigger if exists bookings_protocol_trigger on public.bookings;
create trigger bookings_protocol_trigger before insert on public.bookings
for each row execute function public.make_booking_protocol();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists bookings_updated_at_trigger on public.bookings;
create trigger bookings_updated_at_trigger before update on public.bookings
for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'); $$;

-- Consulta pública protegida por protocolo + telefone. Não revela dados de contato/endereço.
create or replace function public.lookup_booking(p_protocol text, p_phone text)
returns table(protocol text, service_type text, travel_date date, travel_time time, status text, created_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select b.protocol, b.service_type, b.travel_date, b.travel_time, b.status, b.created_at
  from public.bookings b
  where upper(b.protocol) = upper(trim(p_protocol))
    and regexp_replace(b.phone, '[^0-9]', '', 'g') = regexp_replace(p_phone, '[^0-9]', '', 'g')
  limit 1;
$$;

alter table public.profiles enable row level security;
alter table public.bookings enable row level security;

create policy "profile read own or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
-- Perfis não podem alterar o próprio papel pelo cliente. A promoção a admin é manual no SQL Editor.

create policy "admins read bookings" on public.bookings for select to authenticated using (public.is_admin());
create policy "admins update bookings" on public.bookings for update to authenticated
using (public.is_admin()) with check (public.is_admin());

revoke all on public.bookings from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, update on public.bookings to authenticated;
create or replace function public.create_booking(
  p_passenger_name text, p_phone text, p_service_type text,
  p_origin text, p_destination text, p_travel_date date, p_travel_time time,
  p_passengers smallint default 1, p_bags text default 'Não informado', p_notes text default null
)
returns text language plpgsql security definer set search_path = public
as $$
declare new_protocol text;
begin
  if char_length(trim(p_passenger_name)) not between 2 and 120
    or char_length(trim(p_phone)) not between 8 and 25
    or p_service_type not in ('Aeroporto','Viagem particular','Evento','Viagem intermunicipal','Outro')
    or char_length(trim(p_origin)) not between 3 and 240
    or char_length(trim(p_destination)) not between 3 and 240
    or p_travel_date < current_date
    or p_passengers not between 1 and 4
    or p_bags not in ('Não informado','Nenhuma','1','2','3 ou mais')
    or (p_notes is not null and char_length(p_notes) > 1500) then
    raise exception 'Dados inválidos para solicitação';
  end if;
  insert into public.bookings(passenger_name,phone,service_type,origin,destination,travel_date,travel_time,passengers,bags,notes)
  values(trim(p_passenger_name),trim(p_phone),p_service_type,trim(p_origin),trim(p_destination),p_travel_date,p_travel_time,p_passengers,p_bags,nullif(trim(p_notes),''))
  returning protocol into new_protocol;
  return new_protocol;
end; $$;
revoke all on function public.create_booking(text,text,text,text,text,date,time,smallint,text,text) from public;
grant execute on function public.create_booking(text,text,text,text,text,date,time,smallint,text,text) to anon, authenticated;
revoke all on function public.lookup_booking(text,text) from public;
grant execute on function public.lookup_booking(text,text) to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- Criação automática de perfil para novos usuários autenticados.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  insert into public.profiles(id, full_name) values(new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict(id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
