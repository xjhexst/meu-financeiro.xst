-- Meu Financeiro: cole tudo no SQL Editor do Supabase e clique em Run.
-- Pode rodar mais de uma vez sem perder dados.
create table if not exists public.meu_financeiro (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);

-- Cada conta só enxerga a própria linha
alter table public.meu_financeiro enable row level security;

-- Libera a tabela para a API, só para quem entrou com e-mail e senha
revoke all on public.meu_financeiro from anon;
grant select, insert, update on public.meu_financeiro to authenticated;

drop policy if exists "dono_le" on public.meu_financeiro;
drop policy if exists "dono_insere" on public.meu_financeiro;
drop policy if exists "dono_atualiza" on public.meu_financeiro;
create policy "dono_le" on public.meu_financeiro for select to authenticated using ((select auth.uid()) = user_id);
create policy "dono_insere" on public.meu_financeiro for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "dono_atualiza" on public.meu_financeiro for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
