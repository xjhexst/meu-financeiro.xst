# Sincronizar nos 3 aparelhos (celular, tablet e PC)

Os dados continuam salvos em cada aparelho (o app funciona sem internet). A nuvem só espelha e junta as mudanças.
Serviço usado: **Supabase** (plano gratuito). Você precisa fazer isto **uma vez**.

## 1. Criar o projeto (5 minutos)
1. Acesse **supabase.com**, crie uma conta e clique em **New project**.
2. Dê um nome (ex.: meu-financeiro), escolha uma senha para o banco (anote) e a região mais próxima (South America, São Paulo). Aguarde terminar de criar.

## 2. Criar a tabela (cola e executa)
1. No menu da esquerda, abra **SQL Editor** e depois **New query**.
2. Cole o código abaixo (é o mesmo do arquivo `supabase.sql`) e clique em **Run**. (Ele também está no app: Configurações → Sincronização na nuvem → Como configurar → Copiar SQL.)

```sql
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
```
Esse código garante que cada conta só enxerga os próprios dados.

## 3. Desligar a confirmação por e-mail (mais simples)
**Authentication** → **Sign In / Providers** (ou **Providers**) → **Email** → desligue **Confirm email** e salve.
(Se preferir manter ligado, confirme o e-mail recebido antes de tocar em Entrar.)

## 4. Copiar o endereço e a chave
**Project Settings** → **API Keys** (o Project URL também aparece no botão **Connect**): copie o **Project URL** e a chave **anon / publishable**. É a chave pública, feita para ficar no app; a proteção está nas regras do passo 2. **Nunca** use a chave "service_role" / "secret".

## Para os visitantes do site (cada um com seu perfil)
Abra `js/config.js`, preencha `url` e `key` com os seus valores e publique. Assim cada pessoa só informa nome, e-mail e senha, e enxerga apenas os próprios dados.
Atenção: com o site público, qualquer pessoa pode criar conta no seu projeto. Para fechar, desligue **Allow new users to sign up** em Authentication depois que as pessoas certas se cadastrarem.

## 5. Conectar o primeiro aparelho (o que já tem seus dados)
App → **Configurações** → **Sincronização na nuvem**: cole o endereço e a chave, escreva um e-mail e uma senha (mínimo 6 caracteres) e toque em **Criar conta**. Os dados deste aparelho sobem para a nuvem.

## 6. Conectar os outros aparelhos
No primeiro aparelho: Configurações → Sincronização na nuvem → **Copiar código de conexão** e mande para os outros (WhatsApp para você mesma, por exemplo).
Nos outros: Configurações → Sincronização na nuvem → cole o código, escreva o **mesmo e-mail e senha** e toque em **Entrar**.
- Aparelho novo, ainda sem uso: ele baixa os dados da nuvem.
- Aparelho que já tem dados: o app pergunta se prefere **juntar** (recomendado), usar a nuvem ou usar o aparelho.

## Como funciona no dia a dia
- Cada mudança é enviada em poucos segundos; ao abrir o app, voltar para ele, recuperar a internet e a cada 45 segundos ele confere o que há de novo.
- Sem internet tudo funciona; ao voltar a conexão, ele envia e junta as mudanças.
- Se duas pessoas/aparelhos editarem a **mesma conta**, vale a edição mais recente. Excluir uma conta em um aparelho exclui nos outros.
- Tema e sons são de cada aparelho.
- Projetos gratuitos do Supabase são **pausados após cerca de 1 semana sem uso**; se ninguém abrir o app por uma semana, isso pode acontecer. Se pausar, basta clicar em **Restore** no painel do Supabase.
- Faça **⬇ Backup** de vez em quando; é uma segunda proteção.

## Problemas comuns
- "Chave do projeto incorreta": confira se copiou a chave **anon/publishable** inteira.
- "Sem conexão ou endereço do projeto incorreto": o endereço deve começar com https:// e terminar em .supabase.co.
- "E-mail ou senha incorretos": use exatamente os mesmos nos 3 aparelhos.
- "Confirme o e-mail": volte ao passo 3 ou confirme o e-mail recebido.
- Qualquer outro erro aparece com o texto do servidor: me envie a mensagem.
