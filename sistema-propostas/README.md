# Sistema de propostas

Projeto separado do classificador do desafio. A API será feita com Python e
FastAPI; a interface usa React e TypeScript.

## Estrutura inicial com Docker

### Entrada

- A tela começa com texto fixo no componente `web/src/App.tsx`.
- As credenciais do PostgreSQL vêm do arquivo local `.env`.
- `database/init.sql` define as tabelas iniciais e os limites padrão.

### Processo

O Docker Compose inicia três serviços:

- `web`: interface de desenvolvimento em React/TypeScript.
- `api`: API FastAPI; a rota `GET /saude` testa a conexão com PostgreSQL.
- `db`: PostgreSQL com volume persistente `dados_postgres`.

A API acessa o banco pelo nome do serviço `db`, dentro da rede do Docker.

### Saída

- `http://localhost:5173`: tela inicial.
- `http://localhost:3000/saude`: resposta JSON da API e estado do banco.
- A porta `5432` fica disponível para o PostgreSQL.

Com os serviços ativos, a resposta de saúde deve incluir `"banco": "conectado"`.

### Aplicar o esquema num banco já inicializado

O PostgreSQL executa `database/init.sql` automaticamente apenas quando o volume
é criado pela primeira vez. Se o volume já existir, aplique o esquema uma vez:

```powershell
docker compose exec -T db sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /docker-entrypoint-initdb.d/001_init.sql'
```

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
