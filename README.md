# n8n Clone - Workflow Automation Platform

A fully-featured n8n clone built with TypeScript, featuring visual workflow building, multiple triggers, actions, and credential management. All data is stored in-memory for easy local development.

## ✨ Features

### Triggers
- **Manual Trigger** - Execute workflows on-demand
- **Webhook Trigger** - HTTP endpoints to trigger workflows
- **Cron Trigger** - Schedule workflows with cron expressions

### Actions
- **Telegram** - Send messages via Telegram Bot API
- **Email** - Send emails using Resend API
- **LLM** - Call AI models (Anthropic Claude, OpenAI GPT, Google Gemini)

### Core Features
- 🎨 Visual workflow builder with drag-and-drop
- 🔗 Connect triggers and actions with edges
- 🔐 Secure credential management
- 📊 Execution history and monitoring
- 🔄 Dynamic data mapping with `{{nodeId.path}}` syntax
- 💾 In-memory storage (no database setup required)
- 🚀 Monorepo architecture with TurboRepo

## 📁 Project Structure

```
n8n--ts/
├── apps/
│   ├── hooks/              # Webhook receiver (Port 3002)
│   ├── primary-backend/    # Main API (Port 3001)
│   ├── processor/          # Workflow execution engine (Port 3003)
│   ├── worker/             # Action workers
│   └── web/                # Next.js frontend (Port 3000)
├── packages/
│   ├── db/                 # In-memory database
│   ├── queue/              # In-memory job queue
│   └── types/              # Shared TypeScript types
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### Installation

1. **Install pnpm** (if not already installed):
```bash
npm install -g pnpm
```

2. **Install dependencies**:
```bash
cd /Users/sujal/Desktop/Project/n8n--ts
pnpm install
```

3. **Build shared packages**:
```bash
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

4. **Start all services**:
```bash
pnpm dev
```

This will start:
- 🌐 Web UI: http://localhost:3000
- 🔌 API Backend: http://localhost:3001
- 🪝 Webhook Receiver: http://localhost:3002
- ⚙️ Processor: http://localhost:3003
- 👷 Worker: (background service)

### Alternative: Start Services Individually

```bash
# Terminal 1 - Backend API
pnpm dev:backend

# Terminal 2 - Webhook Receiver
pnpm dev:hooks

# Terminal 3 - Processor
pnpm dev:processor

# Terminal 4 - Worker
pnpm dev:worker

# Terminal 5 - Frontend
pnpm dev:web
```

## 📖 Usage Guide

### 1. Create Credentials

Before using actions, you need to add credentials:

1. Go to http://localhost:3000/credentials
2. Click "New Credential"
3. Select credential type and fill in details:

**Telegram:**
- Bot Token: Get from [@BotFather](https://t.me/botfather)

**Resend (Email):**
- API Key: Get from [resend.com](https://resend.com)
- From Email: Your verified sender email

**LLM Providers:**
- Anthropic: API key from [console.anthropic.com](https://console.anthropic.com)
- OpenAI: API key from [platform.openai.com](https://platform.openai.com)
- Gemini: API key from [makersuite.google.com](https://makersuite.google.com)

### 2. Build a Workflow

1. Go to http://localhost:3000
2. Click "New Workflow"
3. Click "Add Node" to add triggers and actions
4. Click on nodes to configure them
5. Connect nodes by dragging from output to input handles
6. Click "Save"

### 3. Execute Workflows

**Manual Trigger:**
- Click the "Play" button on the workflow card

**Webhook Trigger:**
- Configure webhook path (e.g., `/my-webhook`)
- Send HTTP request to: `http://localhost:3002/webhook/my-webhook`
- Example:
  ```bash
  curl -X POST http://localhost:3002/webhook/my-webhook \
    -H "Content-Type: application/json" \
    -d '{"name": "John", "message": "Hello"}'
  ```

**Cron Trigger:**
- Configure cron expression (e.g., `*/5 * * * *` for every 5 minutes)
- Workflow will execute automatically

### 4. Dynamic Data Mapping

Use `{{nodeId.path}}` syntax to reference data from previous nodes:

**Example:**
```
Trigger output: { "body": { "name": "John", "email": "john@example.com" } }

In Telegram action message:
"Hello {{trigger.body.name}}, your email is {{trigger.body.email}}"

Result: "Hello John, your email is john@example.com"
```

### 5. View Executions

- Go to http://localhost:3000/executions
- View execution status, duration, and details
- Click "View Details" to see node outputs and errors

## 🔧 Configuration

### Environment Variables

Create `.env` files in each app directory if needed:

**apps/web/.env.local:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**apps/processor/.env:**
```env
PORT=3003
```

**apps/hooks/.env:**
```env
PORT=3002
PROCESSOR_URL=http://localhost:3003
```

## 📝 Example Workflows

### Example 1: Webhook to Telegram

1. Add Webhook Trigger
   - Path: `/notify`
   - Method: POST

2. Add Telegram Action
   - Select credential
   - Chat ID: Your Telegram chat ID
   - Message: `New notification: {{trigger.body.message}}`

3. Test:
```bash
curl -X POST http://localhost:3002/webhook/notify \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello from webhook!"}'
```

### Example 2: Cron to LLM to Email

1. Add Cron Trigger
   - Expression: `0 9 * * *` (daily at 9 AM)

2. Add LLM Action
   - Provider: Anthropic
   - Prompt: "Write a motivational quote for the day"

3. Add Email Action
   - To: your@email.com
   - Subject: "Daily Motivation"
   - HTML: `<h1>Quote of the Day</h1><p>{{action-xxx.response}}</p>`

### Example 3: Manual Trigger to Multiple Actions

1. Add Manual Trigger

2. Add Telegram Action
   - Message: "Starting workflow..."

3. Add LLM Action
   - Prompt: "Explain quantum computing in simple terms"

4. Add Email Action
   - Subject: "Quantum Computing Explanation"
   - HTML: `<pre>{{action-yyy.response}}</pre>`

## 🏗️ Architecture

### Service Communication

```
┌─────────┐
│   Web   │ ──────────────────┐
│  :3000  │                   │
└─────────┘                   ▼
                        ┌──────────┐
┌─────────┐             │ Backend  │
│  Hooks  │ ────────▶   │  :3001   │
│  :3002  │             └──────────┘
└─────────┘                   │
     │                        │
     ▼                        ▼
┌──────────┐            ┌──────────┐
│Processor │ ◀────────▶ │    DB    │
│  :3003   │            │(In-Memory)│
└──────────┘            └──────────┘
     │
     ▼
┌──────────┐
│  Worker  │
│(Background)│
└──────────┘
```

### Data Flow

1. **Webhook/Manual Trigger** → Hooks/Processor
2. **Processor** creates execution record
3. **Processor** traverses workflow graph
4. **Processor** queues action jobs
5. **Worker** processes jobs (Telegram, Email, LLM)
6. **Worker** updates execution with results

## 🛠️ Development

### Build All Packages

```bash
pnpm build
```

### Clean Build Artifacts

```bash
pnpm clean
```

### Add Dependencies

```bash
# Add to specific package
pnpm --filter primary-backend add express

# Add to workspace root
pnpm add -w typescript
```

## 📦 Tech Stack

- **Frontend:** Next.js 14, React 18, TailwindCSS, ReactFlow
- **Backend:** Express, TypeScript
- **Monorepo:** TurboRepo, pnpm workspaces
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Cron:** node-cron
- **LLM SDKs:** Anthropic SDK, OpenAI SDK

## 🔒 Security Notes

- Credentials are stored in-memory (lost on restart)
- For production, use encrypted database storage
- Add authentication/authorization
- Validate and sanitize all inputs
- Use environment variables for sensitive data

## 🐛 Troubleshooting

### Port Already in Use

If ports are occupied, modify the PORT in each service or kill existing processes:

```bash
# Find process on port
lsof -ti:3000

# Kill process
kill -9 $(lsof -ti:3000)
```

### Dependencies Not Found

```bash
# Clean install
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
pnpm install
```

### Build Errors

```bash
# Rebuild shared packages
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

## 📄 License

MIT

## 🤝 Contributing

This is a demonstration project. Feel free to fork and modify for your needs!

## 🎯 Future Enhancements

- [ ] Persistent database (PostgreSQL/MongoDB)
- [ ] User authentication
- [ ] More triggers (Email, Slack, etc.)
- [ ] More actions (HTTP Request, Database, etc.)
- [ ] Conditional logic nodes
- [ ] Loop nodes
- [ ] Error handling nodes
- [ ] Workflow templates
- [ ] API documentation
- [ ] Docker deployment
- [ ] Cloud deployment guides

---

Built with ❤️ using TypeScript and modern web technologies.
