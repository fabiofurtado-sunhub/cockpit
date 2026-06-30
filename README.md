# BI Sales Dashboard

Dashboard de Business Intelligence para análise de resultados de vendas:
receita, pipeline, leads, perdas, atividades dos closers, MRR e ranking.

Agora com **banco de dados Postgres**, **importação de planilhas** (xlsx/csv) e
**deploy no Vercel**. Os relatórios mensais são processados e salvos no banco —
cada mês vira um período, permitindo comparar a evolução ao longo do tempo.

## Stack

- **Next.js 14** — App Router (Server Components)
- **TypeScript** — Tipagem estática
- **Postgres** (Vercel Postgres / Neon) + **Drizzle ORM**
- **SheetJS (xlsx)** — leitura de planilhas e CSV
- **Tailwind CSS** + **Recharts** + **Lucide React**

## Como funciona

```
 Planilhas do mês (.xlsx/.csv)
        │
        ├─ Página /upload  (interface)  ─┐
        └─ npm run db:ingest (/data)     ├─► parsers ─► Postgres ─► Dashboard
                                          ┘
```

1. Você sobe os relatórios do mês (pela página **Importar Dados** ou colocando
   os arquivos em `/data` e rodando `npm run db:ingest`).
2. Os arquivos são classificados pelo nome, parseados e **salvos no banco**.
3. O dashboard lê do banco e calcula todos os indicadores. Sem banco
   configurado, ele mostra **dados de exemplo** automaticamente.

## Páginas

| Rota | Descrição |
|------|-----------|
| `/visao-geral` | KPIs gerais, receita e metas |
| `/pipeline` | Leads em negociação e entrada imediata |
| `/leads` | Funil de vendas e análise de leads |
| `/leads-perdidos` | Análise de perdas e motivos |
| `/atividades` | Atividades dos closers por tipo e período |
| `/mrr` | Receita recorrente mensal (série histórica) |
| `/ranking` | Ranking de performance dos vendedores |
| `/upload` | **Importar dados** — sobe as planilhas do mês |
| `/configuracoes` | Configurações do sistema |

Use o seletor de **período** no topo para alternar entre os meses importados.

## Banco de dados

Modelo (ver `lib/db/schema.ts`):

| Tabela | Conteúdo |
|--------|----------|
| `periods` | Um registro por mês (`2026-05`, meta, etc.) |
| `deals` | Negócios — criados, em aberto, propostas, perdidos |
| `activities` | Atividades dos closers (ligações, interações) |
| `financial_entries` | Recebido / MRR do controle financeiro |
| `raw_uploads` | Linhas brutas de cada arquivo (rede de segurança em JSONB) |

> Driver: `postgres.js` + Drizzle. Funciona com **Vercel Postgres, Neon ou
> Supabase**. O app procura a conexão nesta ordem: `DATABASE_URL` →
> `POSTGRES_URL` → `POSTGRES_PRISMA_URL` (os dois últimos são injetados
> automaticamente pela integração Supabase/Postgres no Vercel).

### Criar as tabelas

**Opção A — Supabase (sem terminal):** abra o projeto no Supabase →
*SQL Editor* → *New query* → cole o conteúdo de [`supabase/setup.sql`](supabase/setup.sql)
→ *Run*.

**Opção B — via CLI (Vercel Postgres/Neon/Supabase):**

```bash
cp .env.example .env.local      # cole a string de conexão
npm install
npm run db:push                 # cria as tabelas no banco
npm run db:seed                 # (opcional) popula um mês de exemplo
npm run dev
```

### Importar dados

```bash
# coloque os arquivos do mês em /data e rode:
npm run db:ingest               # período inferido pelo nome do arquivo
npm run db:ingest 5 2026        # ou force o mês/ano
```

Ou use a página **/upload** no app (mesmo processamento, pela interface).
Reimportar o mesmo tipo de arquivo **substitui** os dados daquele mês.

Veja `data/README.md` para a lista de relatórios reconhecidos.

## Deploy no Vercel

1. **Banco**: no painel do Vercel → *Storage* → *Create Database* → **Postgres**
   ou **Supabase**. As variáveis (`POSTGRES_URL`, etc.) são injetadas
   automaticamente no projeto — não precisa configurar nada à mão.
2. **Importe o projeto** do GitHub no Vercel (framework detectado: Next.js).
3. **Crie as tabelas** uma única vez: no Supabase, *SQL Editor* → cole
   [`supabase/setup.sql`](supabase/setup.sql) → *Run*. (Ou `npm run db:push`
   localmente com a string de conexão em `.env.local`.)
4. Acesse a URL → **Importar Dados** e suba as planilhas do mês.

> A região de deploy está fixada em `gru1` (São Paulo) no `vercel.json`.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `DATABASE_URL` | Para usar o banco | String de conexão Postgres (Neon/Vercel) |

Sem `DATABASE_URL` o app roda normalmente com os dados de exemplo embutidos.

## Scripts

| Script | Ação |
|--------|------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e produção |
| `npm run db:push` | Cria/atualiza as tabelas no banco |
| `npm run db:generate` | Gera o SQL de migração em `/drizzle` |
| `npm run db:studio` | Abre o Drizzle Studio |
| `npm run db:seed` | Popula um mês de exemplo |
| `npm run db:ingest` | Importa os arquivos de `/data` |

## Design System

| Token | Valor |
|-------|-------|
| Background | `#0F1117` |
| Card | `#1A1D2E` |
| Border | `#2D3147` |
| Accent | `#E53E3E` |
| Texto Primário | `#FFFFFF` |
| Texto Secundário | `#9CA3AF` |
| Barra Azul | `#4A90D9` |
