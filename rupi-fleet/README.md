# Rupi Fleet — Mini Checklist de Frota

Sistema de cadastro de veículos e checklists de inspeção com upload de foto para S3.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Node.js + Fastify + TypeScript strict |
| ORM | Drizzle ORM (migrations versionadas) |
| Banco | PostgreSQL 16 |
| Storage | AWS S3 via presigned URL (LocalStack em dev) |
| Frontend | React 18 + Vite + TypeScript strict |
| Forms | React Hook Form + Zod |
| Data fetching | TanStack React Query v5 |
| Container | Docker Compose |

---

## Como rodar localmente

### Pré-requisitos
- Docker + Docker Compose
- Node.js 20+

### 1. Clonar e configurar variáveis

```bash
git clone <repo>
cd rupi-fleet
cp .env.example .env
```

O `.env` já vem configurado para LocalStack (sem conta AWS real necessária).

### 2. Subir toda a infra

```bash
docker compose up -d
```

Isso sobe: **PostgreSQL 16**, **LocalStack (S3)**, **API** e **Frontend**.

### 3. Rodar migrations (apenas na primeira vez)

```bash
cd backend
npm install
npm run db:migrate
```

> As migrations **não rodam automaticamente no boot** do container — rode manualmente antes de iniciar a aplicação para ter controle explícito sobre cada atualização do schema.

### 4. Desenvolvimento local (hot reload)

```bash
# Terminal 1 — API
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5174  
API: http://localhost:3001  
Health check: http://localhost:3001/health

---

## Variáveis de ambiente

| Variável | Descrição | Padrão dev |
|----------|-----------|------------|
| `DATABASE_URL` | Connection string PostgreSQL | `postgresql://rupi:rupi@localhost:5432/rupi_fleet` |
| `AWS_REGION` | Região AWS | `us-east-1` |
| `S3_BUCKET` | Nome do bucket | `rupi-fleet-photos` |
| `USE_LOCALSTACK` | Usar LocalStack em vez de AWS real | `true` |
| `LOCALSTACK_ENDPOINT` | Endpoint do LocalStack | `http://localhost:4566` |
| `AWS_ACCESS_KEY_ID` | Access key (qualquer valor em LocalStack) | `test` |
| `AWS_SECRET_ACCESS_KEY` | Secret key (qualquer valor em LocalStack) | `test` |
| `PORT` | Porta da API | `3000` |

Para usar **AWS real**: setar `USE_LOCALSTACK=false` e fornecer credenciais IAM reais com permissões `s3:PutObject` e `s3:GetObject` no bucket.

---

## Endpoints da API

```
GET    /health                           → status da API
GET    /vehicles?page=1&limit=20         → lista veículos ativos (paginado)
POST   /vehicles                         → cria veículo
PATCH  /vehicles/:id/deactivate          → soft-delete (active=false)
GET    /vehicles/:id/checklists          → lista checklists do veículo
POST   /checklists/upload-url            → presigned URL para upload de foto
POST   /checklists                       → cria checklist
GET    /checklists/:id                   → detalhe com URL temporária da foto
```

### Exemplos curl

```bash
# Criar veículo
curl -X POST http://localhost:3001/vehicles \
  -H "Content-Type: application/json" \
  -d '{"plate":"ABC-1234","name":"Van 01","brand":"Ford","model":"Transit"}'

# Listar veículos
curl http://localhost:3001/vehicles

# Presigned URL para upload
curl -X POST http://localhost:3001/checklists/upload-url \
  -H "Content-Type: application/json" \
  -d '{"filename":"foto.jpg","contentType":"image/jpeg"}'

# Criar checklist
curl -X POST http://localhost:3001/checklists \
  -H "Content-Type: application/json" \
  -d '{"vehicleId":"<uuid>","tires":"ok","oil":"attention","lights":"ok","notes":"Óleo no limite"}'
```

---

## Decisões e trade-offs

### Fastify em vez de Express
Fastify tem integração nativa com Zod via `fastify-type-provider-zod`, eliminando camadas de validação manuais. O schema Zod valida o request e tipifica automaticamente o handler — zero `any`.

### Drizzle ORM
Drizzle gera tipos TypeScript diretamente do schema, sem geração de código separado (diferente do Prisma). As migrations são SQL puro versionado em `src/db/migrations/`, nunca rodando automático no boot — isso evita o anti-padrão citado no teste.

### Soft-delete
Não existe `DELETE /vehicles`. O endpoint `PATCH /vehicles/:id/deactivate` seta `active = false`. Queries de listagem filtram `WHERE active = true`.

### Upload via presigned URL
O arquivo de foto **nunca passa pelo backend**. O fluxo é:
1. Frontend pede `POST /checklists/upload-url` → recebe URL temporária do S3
2. Frontend faz `PUT` direto ao S3 com o arquivo
3. Apenas a `key` do S3 é salva no banco

Isso evita carregar binários na memória da API e respeita o critério de avaliação.

### LocalStack para dev
Emula S3 localmente via Docker, sem precisar de conta AWS. Troca para AWS real apenas mudando `USE_LOCALSTACK=false` e as credenciais no `.env`.

### React Query sem Redux
Toda sincronização de estado servidor/cliente é gerenciada pelo React Query (cache, invalidação pós-mutation, retry). Não há necessidade de estado global adicional.

---

## Como usei o Claude Code

### Prompts que funcionaram bem

- **Planejamento inicial**: Pedei ao Claude para entrar em plan mode e desenhar a arquitetura completa antes de escrever uma linha. Isso evitou retrabalho de estrutura.
- **Schema Drizzle**: `"Crie o schema Drizzle para vehicles e checklists com soft-delete, UUID primário, FK e timestamps"` — gerou correto de primeira.
- **Fluxo de presigned URL**: `"Implemente o s3Service com getUploadPresignedUrl e getDownloadPresignedUrl suportando LocalStack via env USE_LOCALSTACK"` — acertou a lógica de endpoint condicional.
- **React Query hooks**: `"Crie hooks useVehicles, useCreateVehicle com invalidação de cache pós-mutation"` — padrão TanStack v5 correto.

### Onde o Claude errou e eu ajustei

1. **`db.$count()` inexistente**: O vehicleService gerado usava `db.$count()` que não existe no Drizzle v0.31. Corrigi para `import { count } from "drizzle-orm"` e query explícita.

2. **Top-level await com CommonJS**: O `index.ts` gerado usava `await` no top-level com `"module": "commonjs"` no tsconfig — erro TS1378. Refatorei para `async function main()` envolvendo tudo.

3. **Fastify `withTypeProvider` por rota**: O Claude colocou `app.withTypeProvider<ZodTypeProvider>()` dentro de cada plugin sem registrar os compilers globalmente. Corrigi para registrar `validatorCompiler`/`serializerCompiler` uma vez no `index.ts`.

### Comandos slash utilizados

- `/plan` — Arquitetura do monorepo antes de codificar
- `typescript type-check` via `tsc --noEmit` após cada módulo
- Revisão manual de cada arquivo gerado antes de commitar

---

## Estrutura do projeto

```
rupi-fleet/
├── docker-compose.yml
├── init-s3.sh              # Cria bucket no LocalStack na inicialização
├── .env.example
├── backend/
│   ├── src/
│   │   ├── index.ts        # Fastify bootstrap
│   │   ├── db/
│   │   │   ├── schema.ts   # Drizzle schema (vehicles + checklists)
│   │   │   ├── client.ts   # Pool + drizzle instance
│   │   │   ├── migrate.ts  # Runner de migrations (npm run db:migrate)
│   │   │   └── migrations/ # SQL versionado gerado pelo drizzle-kit
│   │   ├── routes/         # vehicles.ts + checklists.ts
│   │   ├── services/       # vehicleService, checklistService, s3Service
│   │   ├── schemas/        # Zod schemas de validação
│   │   └── errors/         # Helpers HTTP padronizados
│   └── drizzle.config.ts
└── frontend/
    └── src/
        ├── api/            # Hooks React Query (vehicles, checklists)
        ├── pages/          # VehicleList, VehicleForm, ChecklistForm, ChecklistDetail
        ├── components/     # StatusBadge, PhotoUpload, ErrorBoundary
        └── types/          # Tipos compartilhados
```
