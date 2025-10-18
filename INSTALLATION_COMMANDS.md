# Installation Commands - Copy & Paste

## Complete Installation Script

Copy and paste this entire block into your terminal:

```bash
# Navigate to project
cd /Users/sujal/Desktop/Project/n8n--ts

# Install pnpm if not installed
npm install -g pnpm

# Install all dependencies
pnpm install

# Build shared packages
pnpm --filter @n8n-clone/types build && \
pnpm --filter @n8n-clone/db build && \
pnpm --filter @n8n-clone/queue build

# Start all services
pnpm dev
```

## Step-by-Step Commands

If you prefer to run commands one by one:

### 1. Navigate to Project
```bash
cd /Users/sujal/Desktop/Project/n8n--ts
```

### 2. Install pnpm (if needed)
```bash
npm install -g pnpm
```

### 3. Install Dependencies
```bash
pnpm install
```

### 4. Build Types Package
```bash
pnpm --filter @n8n-clone/types build
```

### 5. Build Database Package
```bash
pnpm --filter @n8n-clone/db build
```

### 6. Build Queue Package
```bash
pnpm --filter @n8n-clone/queue build
```

### 7. Start All Services
```bash
pnpm dev
```

## Verify Installation

After starting services, open these URLs:

- http://localhost:3000 (Web UI)
- http://localhost:3001/health (Backend)
- http://localhost:3002/health (Hooks)
- http://localhost:3003/health (Processor)

## What Gets Installed

### Dependencies Count
- **Root**: ~3 packages (turbo, concurrently, typescript)
- **Types**: ~1 package (typescript)
- **DB**: ~2 packages (types, typescript)
- **Queue**: ~2 packages (types, typescript)
- **Primary Backend**: ~10 packages (express, cors, axios, etc.)
- **Hooks**: ~10 packages (express, cors, axios, etc.)
- **Processor**: ~12 packages (express, node-cron, etc.)
- **Worker**: ~8 packages (axios, anthropic, openai, etc.)
- **Web**: ~20 packages (next, react, reactflow, tailwind, etc.)

**Total**: ~68 packages + their dependencies

### Disk Space
- **node_modules**: ~500-800 MB
- **Build artifacts**: ~50-100 MB
- **Total**: ~600-900 MB

### Installation Time
- **Fast internet**: 2-5 minutes
- **Slow internet**: 5-10 minutes

## Services Started

When you run `pnpm dev`, these services start:

1. **primary-backend** (Port 3001) - REST API
2. **hooks** (Port 3002) - Webhook receiver
3. **processor** (Port 3003) - Execution engine
4. **worker** (Background) - Action processor
5. **web** (Port 3000) - Frontend UI

## Expected Terminal Output

You should see output like:

```
🚀 Primary Backend running on http://localhost:3001
🪝 Webhook receiver running on http://localhost:3002
⚙️  Processor running on http://localhost:3003
👷 Worker ready and listening for jobs...
🕐 Setting up cron jobs...
▲ Next.js 14.0.4
- Local:        http://localhost:3000
```

## Troubleshooting Installation

### Error: "pnpm: command not found"
```bash
npm install -g pnpm
```

### Error: "Port 3000 already in use"
```bash
kill -9 $(lsof -ti:3000)
kill -9 $(lsof -ti:3001)
kill -9 $(lsof -ti:3002)
kill -9 $(lsof -ti:3003)
```

### Error: "Cannot find module '@n8n-clone/types'"
```bash
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

### Error: "EACCES: permission denied"
```bash
sudo chown -R $(whoami) /Users/sujal/Desktop/Project/n8n--ts
```

### Complete Clean Reinstall
```bash
cd /Users/sujal/Desktop/Project/n8n--ts
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm -rf apps/*/dist packages/*/dist apps/web/.next
pnpm install
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
pnpm dev
```

## Stop Services

Press `Ctrl+C` in the terminal where services are running.

## Restart Services

```bash
cd /Users/sujal/Desktop/Project/n8n--ts
pnpm dev
```

## Build for Production

```bash
# Build all packages and apps
pnpm build

# Start production servers (in separate terminals)
pnpm --filter primary-backend start
pnpm --filter hooks start
pnpm --filter processor start
pnpm --filter worker start
pnpm --filter web start
```

## Update Dependencies

```bash
# Update all dependencies
pnpm update --recursive

# Rebuild packages
pnpm --filter @n8n-clone/types build
pnpm --filter @n8n-clone/db build
pnpm --filter @n8n-clone/queue build
```

## Check Versions

```bash
# Node.js version (should be >= 18)
node --version

# pnpm version (should be >= 8)
pnpm --version

# Check all package versions
pnpm list --depth=0
```

## Next Steps After Installation

1. Open http://localhost:3000
2. Read [QUICK_START.md](./QUICK_START.md) for first workflow
3. Read [README.md](./README.md) for full documentation
4. Create credentials in the UI
5. Build your first workflow

---

Installation complete! 🎉
