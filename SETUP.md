# Complete Setup Guide

## Step-by-Step Installation

### 1. Install Node.js and pnpm

**macOS:**
```bash
# Install Node.js (if not installed)
brew install node

# Install pnpm
npm install -g pnpm
```

**Verify installation:**
```bash
node --version  # Should be >= 18.0.0
pnpm --version  # Should be >= 8.0.0
```

### 2. Navigate to Project Directory

```bash
cd /Users/sujal/Desktop/Project/n8n--ts
```

### 3. Install All Dependencies

```bash
pnpm install
```

This will install dependencies for all packages and apps in the monorepo.

### 4. Build Shared Packages

The shared packages need to be built before running the apps:

```bash
# Build types package
pnpm --filter @n8n-clone/types build

# Build database package
pnpm --filter @n8n-clone/db build

# Build queue package
pnpm --filter @n8n-clone/queue build
```

### 5. Start All Services

**Option A: Start all services at once (Recommended)**

```bash
pnpm dev
```

This will start all 5 services concurrently.

**Option B: Start services individually**

Open 5 terminal windows/tabs:

```bash
# Terminal 1 - Primary Backend
pnpm --filter primary-backend dev

# Terminal 2 - Webhook Receiver
pnpm --filter hooks dev

# Terminal 3 - Processor
pnpm --filter processor dev

# Terminal 4 - Worker
pnpm --filter worker dev

# Terminal 5 - Web Frontend
pnpm --filter web dev
```

### 6. Verify Services Are Running

Check that all services are accessible:

- Web UI: http://localhost:3000
- Backend API: http://localhost:3001/health
- Webhook Receiver: http://localhost:3002/health
- Processor: http://localhost:3003/health

You should see `{"status":"ok","service":"..."}` for health endpoints.

## First-Time Usage

### 1. Access the Web Interface

Open your browser and go to: http://localhost:3000

### 2. Create Your First Credential

1. Click "Credentials" in the top navigation
2. Click "New Credential"
3. For testing, create a Telegram credential:
   - Name: "My Telegram Bot"
   - Type: Telegram
   - Bot Token: Get from [@BotFather](https://t.me/botfather) on Telegram

**To get a Telegram Bot Token:**
1. Open Telegram and search for @BotFather
2. Send `/newbot`
3. Follow instructions to create a bot
4. Copy the token provided

**To get your Chat ID:**
1. Send a message to your bot
2. Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
3. Look for `"chat":{"id":123456789}` in the response

### 3. Create Your First Workflow

1. Go back to home (http://localhost:3000)
2. Click "New Workflow"
3. Click "Add Node" → "Manual Trigger"
4. Click "Add Node" → "Telegram"
5. Click on the Telegram node to configure:
   - Select your credential
   - Enter your Chat ID
   - Enter message: "Hello from n8n clone!"
6. Connect the Manual Trigger to Telegram by dragging from the bottom of trigger to top of action
7. Click "Save"

### 4. Execute Your First Workflow

1. Go back to workflows list
2. Find your workflow
3. Click the Play (▶) button
4. Check your Telegram - you should receive the message!
5. Click "Executions" to see the execution history

## Testing Different Triggers

### Test Webhook Trigger

1. Create a new workflow with Webhook Trigger
2. Configure webhook path: `/test`
3. Add a Telegram action with message: `Received: {{trigger.body.message}}`
4. Save the workflow
5. Test with curl:

```bash
curl -X POST http://localhost:3002/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello from webhook!"}'
```

### Test Cron Trigger

1. Create a new workflow with Cron Trigger
2. Configure cron expression: `*/1 * * * *` (every minute)
3. Add a Telegram action with message: `Cron executed at {{trigger.timestamp}}`
4. Save the workflow
5. Wait 1 minute - you should receive a message

**Common Cron Expressions:**
- `*/1 * * * *` - Every minute
- `*/5 * * * *` - Every 5 minutes
- `0 * * * *` - Every hour
- `0 9 * * *` - Every day at 9 AM
- `0 9 * * 1` - Every Monday at 9 AM

## Testing LLM Actions

### Setup Anthropic (Claude)

1. Get API key from https://console.anthropic.com
2. Create credential:
   - Type: Anthropic
   - API Key: sk-ant-...

### Setup OpenAI (GPT)

1. Get API key from https://platform.openai.com
2. Create credential:
   - Type: OpenAI
   - API Key: sk-...

### Setup Google Gemini

1. Get API key from https://makersuite.google.com/app/apikey
2. Create credential:
   - Type: Gemini
   - API Key: Your key

### Create LLM Workflow

1. Manual Trigger
2. LLM Action:
   - Provider: Anthropic
   - Select credential
   - Prompt: "Write a haiku about coding"
3. Telegram Action:
   - Message: `AI Response:\n\n{{action-xxx.response}}`
   
Replace `action-xxx` with the actual node ID (shown in the node).

## Testing Email Actions

### Setup Resend

1. Sign up at https://resend.com
2. Verify your domain (or use test domain)
3. Get API key
4. Create credential:
   - Type: Resend
   - API Key: re_...
   - From Email: noreply@yourdomain.com

### Create Email Workflow

1. Manual Trigger
2. Email Action:
   - Select credential
   - To: your@email.com
   - Subject: "Test Email"
   - HTML: `<h1>Hello!</h1><p>This is a test email.</p>`

## Troubleshooting

### Services Won't Start

**Check if ports are in use:**
```bash
lsof -ti:3000  # Web
lsof -ti:3001  # Backend
lsof -ti:3002  # Hooks
lsof -ti:3003  # Processor
```

**Kill processes if needed:**
```bash
kill -9 $(lsof -ti:3000)
```

### Build Errors

**Clean and rebuild:**
```bash
pnpm clean
rm -rf node_modules
pnpm install
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

### Workflow Not Executing

1. Check all services are running
2. Check browser console for errors
3. Check terminal logs for error messages
4. Verify credentials are configured correctly

### Webhook Not Working

1. Verify webhook path is configured (e.g., `/test`)
2. Ensure workflow is saved
3. Check webhook URL: `http://localhost:3002/webhook/YOUR_PATH`
4. Verify hooks service is running on port 3002

### Cron Not Triggering

1. Verify cron expression is valid
2. Check processor logs for cron setup messages
3. Wait for the next scheduled time
4. Cron jobs are checked every minute

## Data Persistence

**Important:** All data is stored in-memory and will be lost when services restart.

When you restart:
- All workflows will be deleted
- All credentials will be deleted
- All executions will be deleted

This is by design for easy local development without database setup.

## Next Steps

1. Explore the visual workflow builder
2. Try combining multiple actions
3. Experiment with data mapping using `{{nodeId.path}}`
4. Build complex workflows with multiple steps
5. Monitor executions in real-time

## Getting Help

- Check README.md for detailed documentation
- Review example workflows in README.md
- Check terminal logs for error messages
- Verify all services are running with health checks

---

Enjoy building workflows! 🚀
