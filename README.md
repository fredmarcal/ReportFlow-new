# ReportFlow — Backend

Backend real e deployável (Next.js App Router + Supabase) para automação de
relatórios de tráfego pago. Conecta Facebook Ads e UTMify, gera relatórios
(diário/semanal/quinzenal/mensal), entrega por WhatsApp (Evolution API), gera
links públicos/privados com senha, agenda automações e expõe webhook para n8n.

## O que já está implementado

- **Banco + segurança:** `supabase/schema.sql` — todas as tabelas com RLS por
  organização (cada agência só enxerga os próprios dados). Trigger cria
  org + perfil + webhook automaticamente no signup.
- **Auth:** Supabase Auth (e-mail/senha). Equipe = membros na mesma org.
- **Facebook:** OAuth (`/api/facebook/connect` → `/api/facebook/callback`),
  listagem das contas de anúncio e leitura de métricas reais (`lib/integrations/facebook.ts`).
- **UTMify:** adapter isolado (`lib/integrations/utmify.ts`).
- **WhatsApp:** envio de texto e documento via Evolution API.
- **Relatórios:** cálculo de período por frequência, consolidação de várias
  contas num único relatório com quebra por conta, persistência no banco.
- **Entrega:** `/api/reports/[id]/deliver` → WhatsApp + link compartilhável.
- **Link público:** `/r/[slug]` com proteção por senha (bcrypt).
- **Agendamento:** `/api/cron/run` (Vercel Cron a cada 15min) — todo dia 9h,
  toda segunda, dia 15, 2º dia útil do mês.
- **Webhook n8n:** `/api/webhooks/[token]` dispara geração via POST.
- **Tokens criptografados:** AES-256-GCM (`lib/crypto.ts`).

## Setup

1. **Supabase**: crie um projeto → SQL Editor → cole e rode `supabase/schema.sql`.
   Em Authentication → Providers, habilite Email.
2. **Env**: copie `.env.example` para `.env.local` e preencha (ver credenciais abaixo).
   Gere as chaves: `openssl rand -hex 32` (para `APP_ENCRYPTION_KEY` e `CRON_SECRET`).
3. **Meta App** (developers.facebook.com): crie um app tipo *Business*, adicione o
   produto *Facebook Login* e *Marketing API*. Em Facebook Login → Settings, cadastre
   o Valid OAuth Redirect URI = `https://SEU_DOMINIO/api/facebook/callback`.
   Para acessar contas que não são suas, o app precisa de **App Review** com a
   permissão `ads_read` (ou usar System User token de cada Business Manager dos clientes).
4. **Deploy** (Vercel): `vercel` → adicione as env vars → o `vercel.json` já agenda o cron.
   Localmente: `npm install && npm run dev`.

## Credenciais que você precisa me enviar

| # | Credencial | Onde pegar |
|---|------------|-----------|
| 1 | `FACEBOOK_APP_ID` + `FACEBOOK_APP_SECRET` | App em developers.facebook.com → Settings → Basic |
| 2 | Status do App Review (`ads_read`) | developers.facebook.com → App Review |
| 3 | `NEXT_PUBLIC_SUPABASE_URL` + anon key + service_role | Supabase → Project Settings → API |
| 4 | `EVOLUTION_API_URL` + `EVOLUTION_API_KEY` + nome da instância | Seu painel Evolution |
| 5 | Token da API do **UTMify** + link da doc atual | Painel UTMify → API/Integrações |
| 6 | Domínio de produção (`APP_URL`) | Onde vai publicar (ex: reportflow.app) |

As chaves `APP_ENCRYPTION_KEY` e `CRON_SECRET` você gera localmente com openssl
e cola na Vercel — não precisa me mandar.

## O que ainda falta (próximos passos)

- **PDF**: rota de geração com `@sparticuz/chromium` + `puppeteer-core` (serverless
  na Vercel) renderizando o `reportHtml`. Estrutura pronta, falta plugar o chromium.
- **Wiring do front**: conectar o protótipo React a estes endpoints (login real,
  fetch das contas, botões chamando `/api/...`).
- **UTMify**: confirmar path/campos exatos com a doc do seu painel (o adapter já
  está isolado pra ajuste de 1 arquivo).
- **System User tokens**: fluxo alternativo ao OAuth para contas de clientes sem App Review.
