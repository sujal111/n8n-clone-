# Complete Folder Structure

```
n8n--ts/
│
├── package.json                    # Root package.json with workspace config
├── pnpm-workspace.yaml            # pnpm workspace configuration
├── turbo.json                     # TurboRepo configuration
├── .gitignore                     # Git ignore file
├── README.md                      # Main documentation
├── SETUP.md                       # Setup guide
└── FOLDER_STRUCTURE.md            # This file
│
├── apps/                          # Application services
│   │
│   ├── primary-backend/           # Main API Backend (Port 3001)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts           # Express server entry point
│   │       └── routes/
│   │           ├── workflows.ts   # Workflow CRUD endpoints
│   │           ├── credentials.ts # Credential CRUD endpoints
│   │           └── executions.ts  # Execution query endpoints
│   │
│   ├── hooks/                     # Webhook Receiver (Port 3002)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── index.ts           # Webhook handler & forwarder
│   │
│   ├── processor/                 # Workflow Execution Engine (Port 3003)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts           # Execution orchestrator
│   │       ├── cron.ts            # Cron job scheduler
│   │       └── utils.ts           # Variable interpolation
│   │
│   ├── worker/                    # Action Workers (Background)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts           # Worker entry point
│   │       └── actions/
│   │           ├── telegram.ts    # Telegram action executor
│   │           ├── email.ts       # Email action executor
│   │           └── llm.ts         # LLM action executor
│   │
│   └── web/                       # Next.js Frontend (Port 3000)
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.js
│       ├── postcss.config.js
│       ├── tailwind.config.js
│       └── src/
│           ├── app/
│           │   ├── layout.tsx            # Root layout
│           │   ├── page.tsx              # Home page (workflow list)
│           │   ├── globals.css           # Global styles
│           │   ├── workflow/
│           │   │   └── [id]/
│           │   │       └── page.tsx      # Workflow builder
│           │   ├── credentials/
│           │   │   └── page.tsx          # Credentials management
│           │   └── executions/
│           │       └── page.tsx          # Executions history
│           └── components/
│               ├── TriggerNode.tsx       # Trigger node component
│               ├── ActionNode.tsx        # Action node component
│               └── NodeConfigModal.tsx   # Node configuration modal
│
└── packages/                      # Shared packages
    │
    ├── types/                     # Shared TypeScript types
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       └── index.ts           # All type definitions
    │
    ├── db/                        # In-memory database
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       └── index.ts           # Database singleton
    │
    └── queue/                     # In-memory job queue
        ├── package.json
        ├── tsconfig.json
        └── src/
            └── index.ts           # Queue implementation
```

## File Descriptions

### Root Files

- **package.json**: Defines workspace structure and global scripts
- **pnpm-workspace.yaml**: Configures pnpm workspaces
- **turbo.json**: TurboRepo build pipeline configuration
- **.gitignore**: Ignores node_modules, dist, .next, etc.

### Apps

#### primary-backend (Port 3001)
Main REST API for managing workflows, credentials, and executions.

**Endpoints:**
- `GET /api/workflows` - List workflows
- `POST /api/workflows` - Create workflow
- `PUT /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow
- `GET /api/credentials` - List credentials
- `POST /api/credentials` - Create credential
- `GET /api/executions` - List executions

#### hooks (Port 3002)
Receives webhook requests and triggers workflow execution.

**Endpoints:**
- `ALL /webhook/*` - Catch-all webhook handler

#### processor (Port 3003)
Orchestrates workflow execution, manages cron jobs.

**Endpoints:**
- `POST /execute` - Execute workflow
- `POST /trigger/manual/:workflowId` - Manual trigger

**Features:**
- BFS graph traversal
- Cron job management
- Variable interpolation
- Job queuing

#### worker (Background)
Processes action jobs from the queue.

**Actions:**
- Telegram: Send messages via Bot API
- Email: Send emails via Resend API
- LLM: Call Anthropic/OpenAI/Gemini APIs

#### web (Port 3000)
Next.js 14 frontend with App Router.

**Pages:**
- `/` - Workflow list
- `/workflow/[id]` - Visual workflow builder
- `/credentials` - Credential management
- `/executions` - Execution history

**Components:**
- TriggerNode: Visual representation of triggers
- ActionNode: Visual representation of actions
- NodeConfigModal: Configuration UI for nodes

### Packages

#### types
Shared TypeScript types used across all services.

**Exports:**
- Enums: TriggerType, ActionType, CredentialType, etc.
- Interfaces: Workflow, Credential, Execution, etc.
- Config types: TelegramActionConfig, EmailActionConfig, etc.

#### db
In-memory database with CRUD operations.

**Features:**
- Workflow storage
- Credential storage
- Execution storage
- Webhook path mapping
- Default user creation

#### queue
In-memory job queue using EventEmitter.

**Features:**
- Job publishing
- Job consumption
- Event-based processing

## Data Flow

### 1. Webhook Trigger Flow
```
HTTP Request → hooks:3002 → processor:3003 → worker → db
```

### 2. Manual Trigger Flow
```
Web UI:3000 → processor:3003 → worker → db
```

### 3. Cron Trigger Flow
```
Cron Scheduler (processor) → processor:3003 → worker → db
```

### 4. Workflow Management Flow
```
Web UI:3000 → primary-backend:3001 → db
```

## Port Allocation

| Service | Port | Purpose |
|---------|------|---------|
| web | 3000 | Frontend UI |
| primary-backend | 3001 | REST API |
| hooks | 3002 | Webhook receiver |
| processor | 3003 | Execution engine |
| worker | - | Background jobs |

## Build Output

After building, each package/app will have a `dist/` directory:

```
apps/primary-backend/dist/
apps/hooks/dist/
apps/processor/dist/
apps/worker/dist/
apps/web/.next/
packages/types/dist/
packages/db/dist/
packages/queue/dist/
```

## Environment Files (Optional)

You can create these files for custom configuration:

```
apps/web/.env.local
apps/primary-backend/.env
apps/hooks/.env
apps/processor/.env
apps/worker/.env
```

## Key Technologies by Service

### Frontend (web)
- Next.js 14 (App Router)
- React 18
- ReactFlow (workflow visualization)
- TailwindCSS (styling)
- Lucide React (icons)
- Axios (HTTP client)

### Backend Services
- Express (REST API)
- TypeScript (type safety)
- node-cron (scheduling)
- Axios (HTTP client)

### External APIs
- Telegram Bot API
- Resend Email API
- Anthropic Claude API
- OpenAI GPT API
- Google Gemini API

## Development Workflow

1. Make changes to code
2. TypeScript watches for changes (in dev mode)
3. Services auto-reload
4. Test in browser at http://localhost:3000

## Production Build

```bash
# Build all packages and apps
pnpm build

# Start production servers
pnpm --filter primary-backend start
pnpm --filter hooks start
pnpm --filter processor start
pnpm --filter worker start
pnpm --filter web start
```

---

This structure follows monorepo best practices with clear separation of concerns.
