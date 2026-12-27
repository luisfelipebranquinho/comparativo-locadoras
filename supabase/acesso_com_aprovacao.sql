create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 80),
  email text not null default '',
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  papel text not null default 'leitor' check (papel in ('leitor','editor','admin')),
  criado_em timestamptz not null default now(),
  decidido_em timestamptz
);
create table public.dias (
  data date primary key,
  precos jsonb not null default '{}'::jsonb check (jsonb_typeof(precos) = 'object' and pg_column_size(precos) < 60000),
  fonte text not null default '' check (char_length(fonte) <= 300),
  atualizado_em timestamptz not null default now()
);
create table public.ajustes (
  id text primary key check (char_length(id) <= 40),
  valor jsonb not null default '{}'::jsonb check (pg_column_size(valor) < 60000)
);

create function private.aprovado() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfis where id = (select auth.uid()) and status = 'aprovado') $$;
create function private.pode_editar() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfis where id = (select auth.uid()) and status = 'aprovado' and papel in ('editor','admin')) $$;
create function private.eh_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfis where id = (select auth.uid()) and status = 'aprovado' and papel = 'admin') $$;

create function private.novo_usuario() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'nome',''), 80), coalesce(new.email,''));
  return new;
end $$;
create function private.email_mudou() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.perfis set email = coalesce(new.email,'') where id = new.id;
  return new;
end $$;
create trigger ao_criar_usuario after insert on auth.users for each row execute function private.novo_usuario();
create trigger ao_mudar_email after update of email on auth.users for each row when (old.email is distinct from new.email) execute function private.email_mudou();

create function private.proteger_perfil() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.id = (select auth.uid()) and (new.status <> 'aprovado' or new.papel <> 'admin') then
    raise exception 'Você não pode remover o seu próprio acesso de administrador';
  end if;
  if new.status is distinct from old.status then new.decidido_em = now(); end if;
  return new;
end $$;
create trigger antes_de_mudar_perfil before update of status, papel on public.perfis for each row execute function private.proteger_perfil();
create function private.marcar_hora() returns trigger language plpgsql set search_path = '' as $$ begin new.atualizado_em = now(); return new; end $$;
create trigger hora_dias before insert or update on public.dias for each row execute function private.marcar_hora();

revoke all on all functions in schema private from public, anon;
grant execute on function private.aprovado(), private.pode_editar(), private.eh_admin() to authenticated;

alter table public.perfis enable row level security;
alter table public.dias enable row level security;
alter table public.ajustes enable row level security;
revoke all on public.perfis, public.dias, public.ajustes from anon, authenticated;
grant select on public.perfis to authenticated;
grant update (status, papel) on public.perfis to authenticated;
grant select, insert, update, delete on public.dias, public.ajustes to authenticated;

create policy ver_perfil on public.perfis for select to authenticated using (id = (select auth.uid()) or (select private.eh_admin()));
create policy admin_decide on public.perfis for update to authenticated using ((select private.eh_admin())) with check ((select private.eh_admin()));
create policy dias_ver on public.dias for select to authenticated using ((select private.aprovado()));
create policy dias_criar on public.dias for insert to authenticated with check ((select private.pode_editar()));
create policy dias_mudar on public.dias for update to authenticated using ((select private.pode_editar())) with check ((select private.pode_editar()));
create policy dias_apagar on public.dias for delete to authenticated using ((select private.pode_editar()));
create policy ajustes_ver on public.ajustes for select to authenticated using ((select private.aprovado()));
create policy ajustes_criar on public.ajustes for insert to authenticated with check ((select private.pode_editar()));
create policy ajustes_mudar on public.ajustes for update to authenticated using ((select private.pode_editar())) with check ((select private.pode_editar()));
create policy ajustes_apagar on public.ajustes for delete to authenticated using ((select private.pode_editar()));
