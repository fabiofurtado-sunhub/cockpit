# 📂 Pasta de dados (`/data`)

Coloque aqui os relatórios mensais exportados do CRM/financeiro. O script
`npm run db:ingest` lê todos os arquivos `.xlsx` / `.xls` / `.csv` desta pasta,
processa e salva no banco de dados Postgres.

## Arquivos reconhecidos

O tipo de cada arquivo é identificado pelo **nome** (sufixos como `(1)`, `(8)`
são ignorados). Nomes esperados:

| Relatório | Vira | Detecção pelo nome (contém) |
|-----------|------|------------------------------|
| Criados Esse mes | Negócios criados | `criados` |
| Negócios em aberto | Pipeline | `em aberto` |
| Propostas do mes | Propostas | `proposta` |
| Negócios perdidos do mes | Perdidos | `perdid` |
| 01 - CONTROLE VENDAS - FINANCEIRO | Financeiro | `controle vendas` / `financeiro` |
| call_reports | Atividades (ligações) | `call_report` |
| Registros de interação - Esse mes | Atividades (interações) | `interacao` |

> O `.html` de referência (ex.: `cimerian_performance_maio2026.html`) **não**
> é importado — serve apenas como espelho visual do mês.

## Como usar

```bash
# 1. configure o banco (.env.local com DATABASE_URL)
# 2. coloque os arquivos do mês nesta pasta
# 3. importe (período inferido pelo nome do arquivo):
npm run db:ingest

# ou force o mês/ano:
npm run db:ingest 5 2026
```

Reimportar o mesmo tipo de arquivo **substitui** os dados daquele mês (idempotente).

Como alternativa, use a página **Importar Dados** (`/upload`) no app — mesmo
processamento, pela interface, sem mexer em arquivos.
