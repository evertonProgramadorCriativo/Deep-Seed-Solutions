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
- `http://localhost:5173/cadastro`: formulário conectado à rota `POST /cadastro`.
- `http://localhost:5173/login`: formulário conectado à rota `POST /login`.
- `http://localhost:5173/propostas`: lista carregada pela API a partir do PostgreSQL.
- `http://localhost:5173/classificacao`: classificação das propostas do PostgreSQL.
- `http://localhost:5173/propostas/nova`: formulário conectado à rota `POST /propostas`.
- `http://localhost:5173/propostas/1/editar`: formulário de edição de proposta (troque `1` pelo ID exibido pela API).
- `http://localhost:3000/saude`: resposta JSON da API e estado do banco.
- `http://localhost:3000/propostas`: lista de propostas em JSON.
- `http://localhost:3000/classificacao`: fila de aprovadas, eliminadas e motivos em JSON.
- A porta `5432` fica disponível para o PostgreSQL.

Com os serviços ativos, a resposta de saúde deve incluir `"banco": "conectado"`.

### Testar as rotas no Postman

Antes, inicie os serviços na pasta `sistema-propostas`:

```powershell
docker compose up -d
```

No Postman, crie uma requisição para cada rota:

#### Conferir a API e o banco

1. Selecione o método `GET`.
2. Informe `http://localhost:3000/saude`.
3. Clique em **Send**. Não é necessário enviar um body.

Resposta esperada: `200 OK`, indicando que a API está conectada ao banco:

```json
{
  "status": "ok funcional",
  "servico": "api",
  "banco": "conectado"
}
```

#### Listar propostas

1. Selecione o método `GET`.
2. Informe `http://localhost:3000/propostas`.
3. Clique em **Send**. Não é necessário enviar um body.

Resposta esperada: `200 OK` com as propostas do banco, ordenadas pelo código.
Cada item inclui o `id` interno do banco, além do código e dos dados da
proposta. Use esse `id` nas rotas de consulta e edição. Se nenhuma proposta
estiver cadastrada, a resposta será uma lista vazia (`[]`).

Na interface, entre com qualquer perfil e abra `http://localhost:5173/propostas`.
A página chama essa rota, mostra o estado de carregamento e então exibe os
dados recebidos. Os registros A a G são inseridos pelo `database/init.sql`;
para incluí-los num banco já existente, aplique o arquivo conforme a seção
“Aplicar o esquema num banco já inicializado” abaixo.

#### Classificar propostas

1. Selecione o método `GET`.
2. Informe `http://localhost:3000/classificacao`.
3. Clique em **Send**. Não é necessário enviar um body.

A resposta inclui os limites atuais da tabela `configuracoes`, a fila aprovada
e as propostas eliminadas com os motivos. Com os dados de demonstração e os
limites padrão, A, B, F e G ficam aprovadas (nessa ordem); C, D e E são
eliminadas. A proposta D é eliminada porque não tem prazo informado.

Na interface, entre com qualquer perfil e abra
`http://localhost:5173/classificacao`. Ela apresenta as mesmas filas em tabelas.
O endpoint reutiliza as regras de `classificar.py`; os limites vêm do banco.

#### Cadastrar uma proposta

1. Selecione o método `POST`.
2. Informe `http://localhost:3000/propostas`.
3. Em **Body** > **raw** > **JSON**, envie uma proposta com código ainda não usado:

```json
{
  "codigo": "H",
  "fornecedor": "Fornecedor 10",
  "custo_reais": 2800.50,
  "prazo_dias_uteis": 4,
  "pessoas": 40
}
```

Uma criação válida retorna `201 Created` com os dados gravados. Códigos
duplicados retornam `409 Conflict`; valores negativos ou formatos inválidos
retornam `422`. `custo_reais`, `prazo_dias_uteis` e `pessoas` podem ser `null`
quando não foram informados. Para testar no front, entre com perfil admin ou
super admin e abra `http://localhost:5173/propostas/nova`; após salvar, acesse
“Ver propostas” para conferir o registro.

#### Consultar e editar uma proposta

Use o `id` retornado por `GET /propostas` ou `POST /propostas`:

1. Para consultar uma proposta, selecione `GET` e informe
   `http://localhost:3000/propostas/1`.
2. Para editar, selecione `PUT` e informe
   `http://localhost:3000/propostas/1`.
3. Em **Body** > **raw** > **JSON**, envie o fornecedor e os valores
   numéricos atualizados (o código não é alterado; campos numéricos omitidos
   serão salvos como `null`):

```json
{
  "fornecedor": "Fornecedor atualizado",
  "custo_reais": 2750.50,
  "prazo_dias_uteis": 4,
  "pessoas": 42
}
```

Uma consulta ou atualização válida retorna `200 OK` com os dados atuais. Um ID
que não existe retorna `404 Not Found`; valores negativos ou formatos inválidos
retornam `422`. No front, entre com perfil admin ou super admin e use **Editar**
na linha da proposta em `/propostas`. A página carrega os dados, permite alterar
os campos e mantém o código somente para leitura.

#### Cadastrar um usuário

1. Selecione o método `POST`.
2. Informe `http://localhost:3000/cadastro`.
3. Abra **Body**, selecione **raw** e escolha **JSON**.
4. Envie dados de teste:

```json
{
  "nome": "Pessoa de teste",
  "email": "pessoa-teste-01@example.com",
  "senha": "SenhaTeste123!"
}
```

O Postman define `Content-Type: application/json` ao selecionar **JSON**.
Clique em **Send**. A primeira tentativa deve retornar `201 Created` com o
`id`, nome, e-mail e papel `comum`. A senha não aparece na resposta e é
armazenada como hash. Cada cadastro bem-sucedido fica salvo no banco, então use
um e-mail de teste novo ao repetir a tentativa.

Respostas para conferir a validação:

- Reenviar o mesmo e-mail: `409 Conflict` (já cadastrado).
- Usar e-mail inválido ou senha com menos de 8 caracteres: `422` (dados inválidos).
- Banco indisponível: `503 Service Unavailable`.

#### Entrar com um usuário

O login só funciona com um usuário que já foi cadastrado. Primeiro, teste
`POST /cadastro` com um e-mail de teste novo e confirme o status `201 Created`.
Depois:

1. Crie outra requisição com o método `POST`.
2. Informe `http://localhost:3000/login`.
3. Em **Body** > **raw** > **JSON**, use exatamente o e-mail e a senha enviados
   no cadastro:

```json
{
  "email": "pessoa-teste-01@example.com",
  "senha": "SenhaTeste123!"
}
```

Credenciais corretas retornam `200 OK` com id, nome, e-mail e papel. Credenciais
incorretas retornam `401 Unauthorized`. Esse retorno pode significar que o
usuário não existe ou que a senha está errada; a API não distingue os casos.
Os dados de exemplo deste README não criam uma conta automaticamente. Se o
cadastro retornar `409 Conflict`, escolha um e-mail novo ou use a senha da conta
já existente. Esta rota ainda não emite token nem protege outras rotas.

Após o login, o front guarda apenas os dados públicos do usuário no
`localStorage` e mostra o nome na tela inicial. Isso é apenas uma demonstração:
sem token, não protege a API nem comprova a identidade em outras requisições.

### Contas locais para testar os perfis

Estas contas de demonstração foram criadas na base local:

| Perfil | E-mail | Senha no arquivo local `.env` |
|---|---|---|
| Admin | `admin.demo@example.com` | `DEMO_ADMIN_PASSWORD` |
| Super admin | `superadmin.demo@example.com` | `DEMO_SUPERADMIN_PASSWORD` |

Abra `sistema-propostas/.env` para consultar as senhas aleatórias. O `.env` é
ignorado pelo Git; as senhas não são publicadas neste README. Use essas contas
somente no ambiente local de demonstração.

Se apagar o volume do banco com `docker compose down -v`, as contas também serão
apagadas. Cadastre-as novamente pela rota `POST /cadastro`, consultando as
senhas no `.env`, e então atribua os papéis no banco:

```powershell
docker compose exec -T db psql -U propostas -d propostas -c "UPDATE usuarios SET papel = CASE email WHEN 'admin.demo@example.com' THEN 'admin' WHEN 'superadmin.demo@example.com' THEN 'super_admin' END WHERE email IN ('admin.demo@example.com', 'superadmin.demo@example.com');"
```

#### Criar uma conta diretamente no banco

O banco armazena `senha_hash`, nunca a senha em texto puro. Com os serviços
iniciados, gere um hash bcrypt no container da API; o comando pede a senha sem
exibi-la e imprime o hash:

```powershell
docker compose exec api python -c "import bcrypt, getpass; senha = getpass.getpass('Nova senha: '); print(bcrypt.hashpw(senha.encode('utf-8'), bcrypt.gensalt()).decode('ascii'))"
```

Abra uma sessão do PostgreSQL:

```powershell
docker compose exec db psql -U propostas -d propostas
```

No prompt `psql`, crie um admin substituindo `HASH_BCRYPT_GERADO` pelo hash
impresso no passo anterior:

```sql
INSERT INTO usuarios (nome, email, senha_hash, papel)
VALUES (
    'Admin de demonstração',
    'admin.novo@example.com',
    'HASH_BCRYPT_GERADO',
    'admin'
);
```

Para criar um super admin diretamente, repita o `INSERT` com outro e-mail e
troque o último valor (`'admin'`) por `'super_admin'`. Se a conta já existir
como `comum`, não insira novamente: atualize somente o papel:

```sql
UPDATE usuarios
SET papel = 'super_admin'
WHERE email = 'admin.novo@example.com';
```

Use a senha que foi digitada no passo de geração para entrar. Não salve a senha
nem o hash no README ou no Git. Esse procedimento é para desenvolvimento local;
as rotas da API ainda não aplicam autorização por papel.

### Menu conforme o perfil

- `comum`: propostas, classificação e gráficos.
- `admin`: as opções do perfil comum, nova proposta e edição de propostas.
- `super_admin`: as opções de admin, usuários e configurações.

Para conferir a lista de propostas, entre com qualquer perfil e abra
`http://localhost:5173/propostas`. A API consulta a tabela `propostas`, ordena
os registros pelo código e devolve JSON com o ID interno. O front percorre a
resposta e formata os valores para a tabela; o prazo ausente da proposta D
aparece como “Não informado”. Admins e super admins também veem a ação **Editar**.
Esta rota ainda não exige autenticação.

A classificação e a criação de propostas usam dados do banco. As páginas de
gráficos, usuários e configurações ainda são indicativas. O front mostra “Sem
permissão” quando o perfil não pode abrir uma rota, mas essa verificação é
apenas visual: alterar o `localStorage` pode contorná-la. A API ainda não aplica
permissões, inclusive nas rotas de propostas e classificação.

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
