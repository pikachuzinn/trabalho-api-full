# Dragon Ball Z API

API RESTful completa com tema Dragon Ball Z, construída com Node.js, Express e SQLite. Possui autenticação JWT, CRUD completo para 3 entidades relacionadas, filtros, paginação, ordenação e testes automatizados.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Node.js | Runtime JavaScript |
| Express | Framework HTTP |
| better-sqlite3 | Banco de dados SQLite (síncrono) |
| jsonwebtoken | Autenticação JWT |
| bcryptjs | Hash de senhas |
| dotenv | Variáveis de ambiente |
| Jest + Supertest | Testes automatizados |

## Estrutura do Projeto

```
├── src/
│   ├── app.js                  # Configuração Express
│   ├── database/
│   │   ├── db.js               # Conexão e criação de tabelas
│   │   └── seed.js             # Script de população inicial
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── racasController.js
│   │   ├── personagensController.js
│   │   └── transformacoesController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── racas.js
│   │   ├── personagens.js
│   │   └── transformacoes.js
│   └── middlewares/
│       ├── auth.js             # Validação JWT
│       └── errorHandler.js     # Tratamento de erros global
├── tests/
│   ├── setup.js
│   ├── auth.test.js
│   ├── racas.test.js
│   ├── personagens.test.js
│   └── transformacoes.test.js
├── index.js                    # Ponto de entrada
├── .env.example
├── render.yaml
└── Dragon Ball Z API.postman_collection.json
```

## Instalação e Execução Local

### Pré-requisitos
- Node.js 18+

### Passos

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd dragonballz-api

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com seus valores

# 4. Popular o banco com dados de Dragon Ball Z (mínimo 20 registros)
npm run seed

# 5. Iniciar o servidor
npm start
```

A API estará disponível em `http://localhost:3000`.

## Variáveis de Ambiente

Crie um arquivo `.env` baseado no `.env.example`:

```env
PORT=3000
JWT_SECRET=sua_chave_secreta_aqui
JWT_EXPIRES=8h
DB_PATH=./dragonball.db
```

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta do servidor | `3000` |
| `JWT_SECRET` | Chave secreta para assinar tokens | `dbz_secret_key` |
| `JWT_EXPIRES` | Tempo de expiração do token | `8h` |
| `DB_PATH` | Caminho do arquivo SQLite | `./dragonball.db` |

## Testes Automatizados

```bash
npm test
```

Os testes cobrem: autenticação (registro, login, token inválido), CRUD completo das 3 entidades, validações, filtros, paginação e rotas protegidas.

## Rotas da API

### Autenticação (públicas)

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/auth/registrar` | Registra novo usuário e retorna token JWT |
| POST | `/auth/login` | Autentica usuário e retorna token JWT |

### Raças

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/racas` | Não | Lista raças com filtros, paginação e ordenação |
| GET | `/racas/:id` | Não | Busca raça por ID (inclui total de personagens) |
| POST | `/racas` | Sim | Cria nova raça |
| PUT | `/racas/:id` | Sim | Atualiza raça |
| DELETE | `/racas/:id` | Sim | Remove raça (proibido se tiver personagens) |

**Query params GET /racas:** `nome`, `planeta_origem`, `order_by`, `order`, `page`, `limit`

### Personagens

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/personagens` | Não | Lista personagens com dados da raça (JOIN) |
| GET | `/personagens/:id` | Não | Busca por ID (inclui raça e transformações) |
| POST | `/personagens` | Sim | Cria personagem |
| PUT | `/personagens/:id` | Sim | Atualiza personagem |
| DELETE | `/personagens/:id` | Sim | Remove personagem (cascade em transformações) |

**Query params GET /personagens:** `nome`, `raca_id`, `eh_vilao`, `nivel_poder_min`, `nivel_poder_max`, `order_by`, `order`, `page`, `limit`

### Transformações

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/transformacoes` | Não | Lista transformações com nome do personagem e raça (JOIN) |
| GET | `/transformacoes/:id` | Não | Busca por ID |
| POST | `/transformacoes` | Sim | Cria transformação |
| PUT | `/transformacoes/:id` | Sim | Atualiza transformação |
| DELETE | `/transformacoes/:id` | Sim | Remove transformação |

**Query params GET /transformacoes:** `nome`, `personagem_id`, `multiplicador_min`, `order_by`, `order`, `page`, `limit`

### Autenticação das rotas protegidas

Inclua o header em todas as requisições POST, PUT e DELETE:

```
Authorization: Bearer <seu_token_jwt>
```

### Exemplo de uso

**Registrar e obter token:**
```bash
curl -X POST http://localhost:3000/auth/registrar \
  -H "Content-Type: application/json" \
  -d '{"nome":"Guerreiro Z","email":"guerreiro@dbz.com","senha":"kamehameha"}'
```

**Listar personagens vilões ordenados por poder:**
```bash
curl "http://localhost:3000/personagens?eh_vilao=true&order_by=nivel_poder&order=desc"
```

**Criar personagem (com token):**
```bash
curl -X POST http://localhost:3000/personagens \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Broly","raca_id":1,"nivel_poder":11000000,"eh_vilao":true}'
```

## Status Codes

| Código | Situação |
|---|---|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 400 | Dados inválidos / violação de regra |
| 401 | Não autenticado / token inválido |
| 404 | Recurso não encontrado |
| 500 | Erro interno do servidor |

## Deploy no Render

1. Faça fork/push do repositório para o GitHub.
2. Acesse [render.com](https://render.com) e crie uma conta.
3. Clique em **New > Web Service** e conecte seu repositório.
4. O Render detectará o `render.yaml` automaticamente.
5. Configure as variáveis de ambiente no painel:
   - `JWT_SECRET` → uma string aleatória e segura
   - `JWT_EXPIRES` → `8h`
   - `DB_PATH` → `./dragonball.db`
6. Após o deploy, execute o seed via **Shell** no painel do Render:
   ```bash
   node src/database/seed.js
   ```
7. A API estará disponível em `https://dragonball-api.onrender.com` (URL gerada pelo Render).

> **Nota:** O plano gratuito do Render usa disco efêmero. Para persistência, considere usar Railway ou um volume persistente no Render.

## Collection Postman

Importe o arquivo `Dragon Ball Z API.postman_collection.json` no Postman. A collection inclui todas as rotas com exemplos de corpo e o token é salvo automaticamente após o login.
