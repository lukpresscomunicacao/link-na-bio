# Link na Bio

App adaptado do Infusion para rodar no Supabase + Cloudflare Pages.

## Estrutura
- `src/core.ts` — cliente Supabase, tipos, seções, tema, links e chamadas ao banco (RPCs).
- `src/components.tsx` — componentes de interface e a página pública.
- `src/App.tsx` — rotas, login, painel e editor.
- `supabase/schema.sql` — tabela, RLS, funções RPC e permissões.
- `supabase/functions/site-extrair/index.ts` — Edge Function que lê um site e devolve nome, bio, foto, links e produtos.

## Variáveis de ambiente (Cloudflare Pages)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Build
- Comando: `npx vite build`
- Saída: `dist`
