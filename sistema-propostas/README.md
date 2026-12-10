# Sistema de propostas

Projeto separado do classificador do desafio. A API será feita com Python e
FastAPI; a interface usa React e TypeScript.

## Estrutura inicial com Docker

### Entrada

- A tela começa com texto fixo no componente `web/src/App.tsx`.
- O banco começa vazio; ainda não há tabelas nem conexão com a API.

### Processo

O Docker Compose inicia três serviços:

- `web`: interface de desenvolvimento em React/TypeScript.
- `api`: API FastAPI com a rota `GET /saude`.
- `db`: PostgreSQL com volume persistente `dados_postgres`.

### Saída

- `http://localhost:5173`: tela inicial.
- `http://localhost:3000/saude`: resposta JSON da API.
- A porta `5432` fica disponível para o PostgreSQL.

### Rodar

Na pasta `sistema-propostas`, copie `.env.example` para `.env` e execute:

```powershell
docker compose up --build
```

Para desligar sem apagar os dados:

```powershell
docker compose down
```

Para apagar também os dados do banco:

```powershell
docker compose down -v
```

As credenciais de `.env.example` são apenas para desenvolvimento local; não
use esses valores em produção. O arquivo `.env` é ignorado pelo Git.
