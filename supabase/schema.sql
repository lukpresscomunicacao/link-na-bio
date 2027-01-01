-- Link na Bio — banco no Supabase (PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do projeto.

create table if not exists public.paginas (
  id serial primary key,
  usuario_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug varchar(80) not null unique,
  instagram varchar(80) not null,
  nome varchar(120),
  foto_url text,
  bio text,
  cor varchar(9) default '#7839EE',
  ativa boolean default true,
  criada_em timestamptz default now(),
  botoes jsonb default '[]'::jsonb,
  secoes jsonb default '{}'::jsonb not null
);

create index if not exists idx_paginas_usuario on public.paginas (usuario_id);

alter table public.paginas enable row level security;

drop policy if exists "dono_le" on public.paginas;
create policy "dono_le" on public.paginas for select using (usuario_id = auth.uid());

drop policy if exists "dono_cria" on public.paginas;
create policy "dono_cria" on public.paginas for insert with check (usuario_id = auth.uid());

drop policy if exists "dono_edita" on public.paginas;
create policy "dono_edita" on public.paginas for update using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

drop policy if exists "dono_apaga" on public.paginas;
create policy "dono_apaga" on public.paginas for delete using (usuario_id = auth.uid());

-- ── Funções chamadas pelo painel ────────────────────────────────────────────

create or replace function public.pg_listar(p_limit int default 50, p_offset int default 0)
returns table (id int, slug varchar, instagram varchar, nome varchar, foto_url text, cor varchar, ativa boolean, criada_em timestamptz, total_botoes int)
language sql security definer set search_path = public as $$
  select p.id, p.slug, p.instagram, p.nome, p.foto_url, p.cor, p.ativa, p.criada_em, jsonb_array_length(coalesce(p.botoes, '[]'::jsonb))
  from paginas p
  where p.usuario_id = auth.uid()
  order by p.criada_em desc
  limit p_limit offset p_offset
$$;

create or replace function public.pg_obter(p_id int)
returns table (id int, slug varchar, instagram varchar, nome varchar, foto_url text, bio text, cor varchar, ativa boolean, botoes jsonb, secoes jsonb)
language sql security definer set search_path = public as $$
  select p.id, p.slug, p.instagram, p.nome, p.foto_url, p.bio, p.cor, p.ativa, p.botoes, p.secoes
  from paginas p
  where p.usuario_id = auth.uid() and p.id = p_id
$$;

create or replace function public.pg_criar(p_slug text, p_instagram text, p_cor text, p_botoes jsonb)
returns table (id int, slug varchar, instagram varchar, nome varchar, foto_url text, cor varchar, ativa boolean, criada_em timestamptz, total_botoes int)
language sql security definer set search_path = public as $$
  insert into paginas (usuario_id, slug, instagram, nome, cor, botoes)
  values (auth.uid(), p_slug, p_instagram, p_instagram, p_cor, coalesce(p_botoes, '[]'::jsonb))
  returning paginas.id, paginas.slug, paginas.instagram, paginas.nome, paginas.foto_url, paginas.cor, paginas.ativa, paginas.criada_em, jsonb_array_length(paginas.botoes)
$$;

create or replace function public.pg_atualizar_com_secoes(p_id int, p_nome text, p_foto_url text, p_bio text, p_cor text, p_ativa boolean, p_botoes jsonb, p_secoes jsonb)
returns table (id int, slug varchar, instagram varchar, nome varchar, foto_url text, cor varchar, ativa boolean, criada_em timestamptz, total_botoes int)
language sql security definer set search_path = public as $$
  update paginas p
  set nome = p_nome, foto_url = p_foto_url, bio = p_bio, cor = p_cor, ativa = p_ativa,
      botoes = coalesce(p_botoes, '[]'::jsonb), secoes = coalesce(p_secoes, '{}'::jsonb)
  where p.usuario_id = auth.uid() and p.id = p_id
  returning p.id, p.slug, p.instagram, p.nome, p.foto_url, p.cor, p.ativa, p.criada_em, jsonb_array_length(p.botoes)
$$;

create or replace function public.pg_alternar(p_id int, p_ativa boolean)
returns table (id int, ativa boolean)
language sql security definer set search_path = public as $$
  update paginas p set ativa = p_ativa
  where p.usuario_id = auth.uid() and p.id = p_id
  returning p.id, p.ativa
$$;

create or replace function public.pg_duplicar(p_id int, p_slug text)
returns table (id int, slug varchar, instagram varchar, nome varchar, foto_url text, cor varchar, ativa boolean, criada_em timestamptz, total_botoes int)
language sql security definer set search_path = public as $$
  insert into paginas (usuario_id, slug, instagram, nome, foto_url, bio, cor, ativa, botoes, secoes)
  select p.usuario_id, p_slug, p.instagram, p.nome, p.foto_url, p.bio, p.cor, false, p.botoes, p.secoes
  from paginas p
  where p.usuario_id = auth.uid() and p.id = p_id
  returning paginas.id, paginas.slug, paginas.instagram, paginas.nome, paginas.foto_url, paginas.cor, paginas.ativa, paginas.criada_em, jsonb_array_length(paginas.botoes)
$$;

create or replace function public.pg_excluir(p_id int)
returns void
language sql security definer set search_path = public as $$
  delete from paginas p where p.usuario_id = auth.uid() and p.id = p_id
$$;

-- Página pública: só o que está ativo, sem exigir login.
create or replace function public.pg_publica(p_slug text)
returns table (slug varchar, instagram varchar, nome varchar, foto_url text, bio text, cor varchar, botoes jsonb, secoes jsonb)
language sql security definer set search_path = public as $$
  select p.slug, p.instagram, p.nome, p.foto_url, p.bio, p.cor, p.botoes, p.secoes
  from paginas p
  where p.slug = p_slug and p.ativa = true
$$;

-- ── Permissões ──────────────────────────────────────────────────────────────
revoke execute on function public.pg_listar(int, int) from public, anon;
revoke execute on function public.pg_obter(int) from public, anon;
revoke execute on function public.pg_criar(text, text, text, jsonb) from public, anon;
revoke execute on function public.pg_atualizar_com_secoes(int, text, text, text, text, boolean, jsonb, jsonb) from public, anon;
revoke execute on function public.pg_alternar(int, boolean) from public, anon;
revoke execute on function public.pg_duplicar(int, text) from public, anon;
revoke execute on function public.pg_excluir(int) from public, anon;
grant execute on function public.pg_listar(int, int) to authenticated;
grant execute on function public.pg_obter(int) to authenticated;
grant execute on function public.pg_criar(text, text, text, jsonb) to authenticated;
grant execute on function public.pg_atualizar_com_secoes(int, text, text, text, text, boolean, jsonb, jsonb) to authenticated;
grant execute on function public.pg_alternar(int, boolean) to authenticated;
grant execute on function public.pg_duplicar(int, text) to authenticated;
grant execute on function public.pg_excluir(int) to authenticated;
grant execute on function public.pg_publica(text) to anon, authenticated;
