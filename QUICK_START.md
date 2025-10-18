# Quick Start Guide - Copy & Paste Commands

## Prerequisites Check

```bash
# Check Node.js version (should be >= 18)
node --version

# Check if pnpm is installed
pnpm --version

# If pnpm not installed, install it
npm install -g pnpm
```

## Installation (Copy & Paste)

```bash
# Navigate to project directory
cd /Users/sujal/Desktop/Project/n8n--ts

# Install all dependencies
pnpm install

# Build shared packages (IMPORTANT!)
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

## Start Application (Copy & Paste)

### Option 1: Start All Services at Once (Recommended)

```bash
pnpm dev
```

### Option 2: Start Services Individually

Open 5 terminal tabs and run one command in each:

**Terminal 1:**
```bash
cd /Users/sujal/Desktop/Project/n8n--ts && pnpm --filter primary-backend dev
```

**Terminal 2:**
```bash
cd /Users/sujal/Desktop/Project/n8n--ts && pnpm --filter hooks dev
```

**Terminal 3:**
```bash
cd /Users/sujal/Desktop/Project/n8n--ts && pnpm --filter processor dev
```

**Terminal 4:**
```bash
cd /Users/sujal/Desktop/Project/n8n--ts && pnpm --filter worker dev
```

**Terminal 5:**
```bash
cd /Users/sujal/Desktop/Project/n8n--ts && pnpm --filter web dev
```

## Verify Installation

Open these URLs in your browser:

- **Web UI**: http://localhost:3000
- **Backend Health**: http://localhost:3001/health
- **Hooks Health**: http://localhost:3002/health
- **Processor Health**: http://localhost:3003/health

You should see the web interface and health checks returning `{"status":"ok"}`.

## Create Your First Workflow

### 1. Get Telegram Bot Token (For Testing)

```bash
# Open Telegram and search for @BotFather
# Send: /newbot
# Follow instructions and copy the token
```

### 2. Get Your Telegram Chat ID

```bash
# Replace YOUR_BOT_TOKEN with your actual token
# Send a message to your bot first, then run:
curl https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates

# Look for "chat":{"id":123456789} in the response
```

### 3. Create Credential in Web UI

1. Go to http://localhost:3000/credentials
2. Click "New Credential"
3. Select "Telegram"
4. Name: "My Bot"
5. Bot Token: (paste your token)
6. Click "Save"

### 4. Create Workflow

1. Go to http://localhost:3000
2. Click "New Workflow"
3. Click "Add Node" → "Manual Trigger"
4. Click "Add Node" → "Telegram"
5. Click on Telegram node:
   - Select credential: "My Bot"
   - Chat ID: (your chat ID)
   - Message: "Hello from n8n clone!"
6. Drag from bottom of Manual Trigger to top of Telegram node
7. Click "Save"

### 5. Execute Workflow

1. Go back to home
2. Click the Play (▶) button on your workflow
3. Check Telegram - you should receive the message!

## Test Webhook Trigger

### 1. Create Webhook Workflow

1. Create new workflow
2. Add "Webhook" trigger
3. Configure path: `/test`
4. Add Telegram action
5. Message: `Webhook received: {{trigger.body.message}}`
6. Connect and save

### 2. Test with curl

```bash
curl -X POST http://localhost:3002/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello from webhook!"}'
```

## Test Cron Trigger

### 1. Create Cron Workflow

1. Create new workflow
2. Add "Cron" trigger
3. Expression: `*/1 * * * *` (every minute)
4. Add Telegram action
5. Message: `Cron triggered at {{trigger.timestamp}}`
6. Connect and save

### 2. Wait and Check

Wait 1 minute - you should receive a Telegram message automatically!

## Common Cron Expressions

```bash
*/1 * * * *   # Every minute
*/5 * * * *   # Every 5 minutes
0 * * * *     # Every hour
0 9 * * *     # Every day at 9 AM
0 9 * * 1     # Every Monday at 9 AM
0 0 1 * *     # First day of every month
```

## Troubleshooting

### Ports Already in Use

```bash
# Kill processes on ports
kill -9 $(lsof -ti:3000)
kill -9 $(lsof -ti:3001)
kill -9 $(lsof -ti:3002)
kill -9 $(lsof -ti:3003)
```

### Clean Reinstall

```bash
cd /Users/sujal/Desktop/Project/n8n--ts

# Remove all node_modules
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules

# Remove build artifacts
rm -rf apps/*/dist
rm -rf packages/*/dist
rm -rf apps/web/.next

# Reinstall
pnpm install

# Rebuild
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

### Services Not Starting

```bash
# Check Node version
node --version  # Should be >= 18

# Check pnpm version
pnpm --version  # Should be >= 8

# Try building packages again
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

## Stop All Services

Press `Ctrl+C` in the terminal where you ran `pnpm dev`

Or if running individually, press `Ctrl+C` in each terminal.

## What's Next?

- Read [README.md](./README.md) for detailed documentation
- Read [SETUP.md](./SETUP.md) for comprehensive setup guide
- Explore the workflow builder
- Try different triggers and actions
- Build complex multi-step workflows

## Getting Help

Check the logs in your terminal for error messages. Most issues are related to:
1. Ports already in use
2. Packages not built
3. Missing dependencies

---

Enjoy building workflows! 🚀
