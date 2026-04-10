# BI Sales Dashboard

Dashboard de Business Intelligence para análise de vendas, pipeline, leads e MRR. Desenvolvido com Next.js 14 (App Router), Tailwind CSS e Recharts.

## Stack

- **Next.js 14** — App Router
- **TypeScript** — Tipagem estática
- **Tailwind CSS** — Estilização
- **Recharts** — Gráficos interativos
- **Lucide React** — Ícones

## Páginas

| Rota | Descrição |
|------|-----------|
| `/visao-geral` | KPIs gerais, receita e metas |
| `/pipeline` | Leads em negociação e entrada imediata |
| `/leads` | Funil de vendas e análise de leads |
| `/leads-perdidos` | Análise de perdas e motivos |
| `/atividades` | Atividades dos closers por tipo e período |
| `/mrr` | Receita recorrente mensal |
| `/ranking` | Ranking de performance dos vendedores |
| `/configuracoes` | Configurações do sistema |

## Instalação

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Build de produção

```bash
npm run build
npm start
```

## Deploy no Vercel

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Ou conecte o repositório diretamente no [vercel.com](https://vercel.com) para CI/CD automático.

## Variáveis de Ambiente

Nenhuma variável de ambiente é necessária para rodar com dados mock.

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
