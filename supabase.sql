-- Cole no SQL Editor do Supabase. sync_code deve ser aleatório e privado (32+ caracteres).
create extension if not exists pgcrypto;
create table if not exists public.enem_sync_vault (
  code_hash text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.enem_sync_vault enable row level security;
revoke all on public.enem_sync_vault from anon, authenticated;

create or replace function public.enem_sync_read(p_sync_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  if length(p_sync_code) < 32 then raise exception 'sync_code deve ter ao menos 32 caracteres'; end if;
  select jsonb_build_object('payload',v.payload,'updated_at',v.updated_at)
    into result from public.enem_sync_vault v
    where v.code_hash = encode(extensions.digest(p_sync_code, 'sha256'),'hex');
  return result;
end; $$;

create or replace function public.enem_sync_write(p_sync_code text, p_payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(p_sync_code) < 32 then raise exception 'sync_code deve ter ao menos 32 caracteres'; end if;
  if jsonb_typeof(p_payload) <> 'object' then raise exception 'payload inválido'; end if;
  insert into public.enem_sync_vault(code_hash,payload,updated_at)
  values (encode(extensions.digest(p_sync_code, 'sha256'),'hex'),p_payload,now())
  on conflict(code_hash) do update set payload=excluded.payload,updated_at=now();
end; $$;
revoke all on function public.enem_sync_read(text) from public;
revoke all on function public.enem_sync_write(text,jsonb) from public;
grant execute on function public.enem_sync_read(text) to anon, authenticated;
grant execute on function public.enem_sync_write(text,jsonb) to anon, authenticated;
