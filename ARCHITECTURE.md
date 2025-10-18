# Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                     http://localhost:3000                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NEXT.JS WEB APP                             │
│                         (Port 3000)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │   Home   │  │ Workflow │  │  Creds   │  │Executions│       │
│  │   Page   │  │ Builder  │  │   Page   │  │   Page   │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  Components: TriggerNode, ActionNode, NodeConfigModal          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ REST API
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PRIMARY BACKEND API                            │
│                       (Port 3001)                                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Routes:                                                │    │
│  │  • GET/POST/PUT/DELETE /api/workflows                  │    │
│  │  • GET/POST/PUT/DELETE /api/credentials                │    │
│  │  • GET /api/executions                                 │    │
│  └────────────────────────────────────────────────────────┘    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    IN-MEMORY DATABASE                            │
│                      (@n8n-clone/db)                             │
│  ┌──────────────────────────────────────────────────────┐      │
│  │  • Map<string, Workflow>                             │      │
│  │  • Map<string, Credential>                           │      │
│  │  • Map<string, Execution>                            │      │
│  │  • Map<string, string> (webhook mappings)            │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
                             ▲
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│   WEBHOOK    │   │  PROCESSOR   │   │    WORKER    │
│   RECEIVER   │   │    ENGINE    │   │   SERVICE    │
│  (Port 3002) │   │  (Port 3003) │   │ (Background) │
└──────────────┘   └──────────────┘   └──────────────┘
        │                    │                    ▲
        │                    │                    │
        └────────────────────┴────────────────────┘
```

## Detailed Component Architecture

### 1. Web Frontend (Next.js)

```
┌─────────────────────────────────────────┐
│           Next.js App Router            │
├─────────────────────────────────────────┤
│  Pages:                                 │
│  • / (Home - Workflow List)             │
│  • /workflow/[id] (Visual Builder)      │
│  • /credentials (Credential Manager)    │
│  • /executions (Execution History)      │
├─────────────────────────────────────────┤
│  Components:                            │
│  • TriggerNode (Visual)                 │
│  • ActionNode (Visual)                  │
│  • NodeConfigModal (Config UI)          │
├─────────────────────────────────────────┤
│  Libraries:                             │
│  • ReactFlow (Canvas)                   │
│  • TailwindCSS (Styling)                │
│  • Lucide (Icons)                       │
│  • Axios (HTTP)                         │
└─────────────────────────────────────────┘
```

### 2. Backend Services

```
┌─────────────────────────────────────────┐
│        Primary Backend (Express)        │
├─────────────────────────────────────────┤
│  Responsibilities:                      │
│  • Workflow CRUD operations             │
│  • Credential CRUD operations           │
│  • Execution queries                    │
│  • Data validation                      │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│       Webhook Receiver (Express)        │
├─────────────────────────────────────────┤
│  Responsibilities:                      │
│  • Receive HTTP webhooks                │
│  • Match webhook path to workflow       │
│  • Forward to processor                 │
│  • Return response to caller            │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│        Processor (Express + Cron)       │
├─────────────────────────────────────────┤
│  Responsibilities:                      │
│  • Execute workflows                    │
│  • Manage cron schedules                │
│  • Traverse workflow graph (BFS)        │
│  • Queue action jobs                    │
│  • Track execution status               │
│  • Interpolate variables                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│         Worker (Event-Driven)           │
├─────────────────────────────────────────┤
│  Responsibilities:                      │
│  • Process action jobs from queue       │
│  • Execute Telegram actions             │
│  • Execute Email actions                │
│  • Execute LLM actions                  │
│  • Update execution results             │
└─────────────────────────────────────────┘
```

### 3. Shared Packages

```
┌─────────────────────────────────────────┐
│         @n8n-clone/types                │
├─────────────────────────────────────────┤
│  • TypeScript type definitions          │
│  • Enums (TriggerType, ActionType)      │
│  • Interfaces (Workflow, Credential)    │
│  • Config types                         │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│          @n8n-clone/db                  │
├─────────────────────────────────────────┤
│  • In-memory storage (Maps)             │
│  • CRUD operations                      │
│  • Webhook path mapping                 │
│  • Default user creation                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│         @n8n-clone/queue                │
├─────────────────────────────────────────┤
│  • In-memory job queue                  │
│  • EventEmitter-based                   │
│  • Job publishing                       │
│  • Job consumption                      │
└─────────────────────────────────────────┘
```

## Data Flow Diagrams

### Manual Trigger Flow

```
┌──────┐     ┌─────┐     ┌───────────┐     ┌────────┐     ┌──────┐
│ User │────▶│ Web │────▶│ Processor │────▶│ Queue  │────▶│Worker│
└──────┘     └─────┘     └───────────┘     └────────┘     └──────┘
   Click       POST          Execute          Add Job      Process
   Play      /trigger       Workflow                        Action
   Button    /manual
                                                               │
                                                               ▼
                                                          ┌────────┐
                                                          │   DB   │
                                                          │ Update │
                                                          └────────┘
```

### Webhook Trigger Flow

```
┌─────────┐     ┌───────┐     ┌───────────┐     ┌────────┐     ┌──────┐
│External │────▶│ Hooks │────▶│ Processor │────▶│ Queue  │────▶│Worker│
│ System  │     └───────┘     └───────────┘     └────────┘     └──────┘
└─────────┘        │              │                  │             │
   POST            │              │                  │             │
   /webhook/       │              │                  │             │
   my-path         ▼              ▼                  ▼             ▼
              Find Workflow   Execute          Add Jobs      Process
              by Path         Workflow                        Actions
                                                                  │
                                                                  ▼
                                                             ┌────────┐
                                                             │   DB   │
                                                             │ Update │
                                                             └────────┘
```

### Cron Trigger Flow

```
┌──────────┐     ┌───────────┐     ┌────────┐     ┌──────┐
│   Cron   │────▶│ Processor │────▶│ Queue  │────▶│Worker│
│ Scheduler│     └───────────┘     └────────┘     └──────┘
└──────────┘          │                │              │
    Every             │                │              │
    Minute            ▼                ▼              ▼
                 Check Cron       Add Jobs      Process
                 Workflows                       Actions
                      │                              │
                      ▼                              ▼
                 Execute                        ┌────────┐
                 Matching                       │   DB   │
                 Workflows                      │ Update │
                                                └────────┘
```

### Workflow Execution Flow

```
┌────────────────────────────────────────────────────────────┐
│                    WORKFLOW EXECUTION                       │
└────────────────────────────────────────────────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Create         │
                    │  Execution      │
                    │  Record         │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Find Trigger   │
                    │  Node           │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Execute        │
                    │  Trigger        │
                    │  (Get Data)     │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Build Graph    │
                    │  (Nodes/Edges)  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  BFS Traversal  │
                    │  of Graph       │
                    └────────┬────────┘
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
        ┌───────────────┐         ┌───────────────┐
        │  Action Node  │         │  Action Node  │
        │  #1           │         │  #2           │
        └───────┬───────┘         └───────┬───────┘
                │                         │
                ▼                         ▼
        ┌───────────────┐         ┌───────────────┐
        │  Interpolate  │         │  Interpolate  │
        │  Variables    │         │  Variables    │
        └───────┬───────┘         └───────┬───────┘
                │                         │
                ▼                         ▼
        ┌───────────────┐         ┌───────────────┐
        │  Queue Job    │         │  Queue Job    │
        └───────┬───────┘         └───────┬───────┘
                │                         │
                └────────────┬────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Worker         │
                    │  Processes      │
                    │  Jobs           │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Update         │
                    │  Execution      │
                    │  Status         │
                    └─────────────────┘
```

## Variable Interpolation System

```
┌─────────────────────────────────────────────────────────┐
│              VARIABLE INTERPOLATION                      │
└─────────────────────────────────────────────────────────┘

Input String:
"Hello {{trigger.body.name}}, your email is {{trigger.body.email}}"

                        ▼

┌─────────────────────────────────────────────────────────┐
│  1. Find all {{...}} patterns using regex               │
│     Pattern: /\{\{([^}]+)\}\}/g                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  2. For each match:                                     │
│     • Extract path: "trigger.body.name"                 │
│     • Split by dots: ["trigger", "body", "name"]        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  3. Traverse nodeOutputs object:                        │
│     nodeOutputs["trigger"]["body"]["name"]              │
│     = "John"                                            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  4. Replace {{...}} with actual value                   │
│     "Hello John, your email is john@example.com"        │
└─────────────────────────────────────────────────────────┘
```

## Action Execution Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  ACTION WORKER                           │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
            ┌───────────────────────┐
            │   Receive Job from    │
            │   Queue               │
            └───────────┬───────────┘
                        │
            ┌───────────┴───────────┐
            │                       │
            ▼                       ▼
    ┌───────────────┐       ┌───────────────┐
    │   TELEGRAM    │       │     EMAIL     │
    │   ACTION      │       │     ACTION    │
    └───────┬───────┘       └───────┬───────┘
            │                       │
            ▼                       ▼
    ┌───────────────┐       ┌───────────────┐
    │ Get Credential│       │ Get Credential│
    │ (Bot Token)   │       │ (API Key)     │
    └───────┬───────┘       └───────┬───────┘
            │                       │
            ▼                       ▼
    ┌───────────────┐       ┌───────────────┐
    │ Call Telegram │       │ Call Resend   │
    │ Bot API       │       │ API           │
    └───────┬───────┘       └───────┬───────┘
            │                       │
            └───────────┬───────────┘
                        │
                        ▼
            ┌───────────────────────┐
            │   Update Execution    │
            │   with Result         │
            └───────────────────────┘

                        │
                        ▼
            ┌───────────────────────┐
            │      LLM ACTION       │
            └───────────┬───────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  ANTHROPIC   │ │    OPENAI    │ │    GEMINI    │
│   (Claude)   │ │     (GPT)    │ │   (Google)   │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│Get Credential│ │Get Credential│ │Get Credential│
│  (API Key)   │ │  (API Key)   │ │  (API Key)   │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Call Claude  │ │  Call GPT    │ │ Call Gemini  │
│     API      │ │     API      │ │     API      │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┴────────────────┘
                        │
                        ▼
            ┌───────────────────────┐
            │   Return Response     │
            │   with Usage Stats    │
            └───────────────────────┘
```

## Port Allocation Strategy

```
┌──────────────────────────────────────────────────────┐
│                  PORT ALLOCATION                      │
├──────────────────────────────────────────────────────┤
│  3000  │  Web Frontend (Next.js)                     │
│  3001  │  Primary Backend (REST API)                 │
│  3002  │  Webhook Receiver                           │
│  3003  │  Processor (Execution Engine)               │
│   -    │  Worker (Background, no port)               │
└──────────────────────────────────────────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   SECURITY LAYERS                        │
├─────────────────────────────────────────────────────────┤
│  1. CORS         │  Enabled on all services             │
│  2. Credentials  │  Isolated per user                   │
│  3. API Keys     │  Stored in DB, not in code           │
│  4. Validation   │  Basic input validation              │
│  5. Error Handling│ Try-catch in all executors          │
└─────────────────────────────────────────────────────────┘
```

## Scalability Considerations

```
Current Architecture (Single Instance):
┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
│  Web   │  │Backend │  │ Hooks  │  │Processor│
└────────┘  └────────┘  └────────┘  └────────┘
     │           │           │           │
     └───────────┴───────────┴───────────┘
                      │
                 ┌────────┐
                 │   DB   │
                 │(Memory)│
                 └────────┘

Future Architecture (Scalable):
┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
│  Web   │  │Backend │  │ Hooks  │  │Processor│
│   x3   │  │   x3   │  │   x2   │  │   x2    │
└────────┘  └────────┘  └────────┘  └────────┘
     │           │           │           │
     └───────────┴───────────┴───────────┘
                      │
            ┌─────────┴─────────┐
            │                   │
       ┌────────┐          ┌────────┐
       │ Redis  │          │Postgres│
       │(Queue) │          │  (DB)  │
       └────────┘          └────────┘
```

---

This architecture provides a solid foundation for a production-ready workflow automation platform.
