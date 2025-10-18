// Trigger Types
export enum TriggerType {
  MANUAL = 'MANUAL',
  WEBHOOK = 'WEBHOOK',
  CRON = 'CRON',
}

// Action Types
export enum ActionType {
  TELEGRAM = 'TELEGRAM',
  EMAIL = 'EMAIL',
  LLM = 'LLM',
}

// Credential Types
export enum CredentialType {
  TELEGRAM = 'TELEGRAM',
  RESEND = 'RESEND',
  ANTHROPIC = 'ANTHROPIC',
  OPENAI = 'OPENAI',
  GEMINI = 'GEMINI',
}

// LLM Provider Types
export enum LLMProvider {
  ANTHROPIC = 'ANTHROPIC',
  OPENAI = 'OPENAI',
  GEMINI = 'GEMINI',
}

// Node Types
export interface BaseNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: any;
}

export interface TriggerNode extends BaseNode {
  type: 'trigger';
  data: {
    triggerType: TriggerType;
    config?: any;
  };
}

export interface ActionNode extends BaseNode {
  type: 'action';
  data: {
    actionType: ActionType;
    config: any;
    credentialId?: string;
  };
}

export type WorkflowNode = TriggerNode | ActionNode;

// Edge/Connection
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

// Workflow
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

// Credential
export interface Credential {
  id: string;
  name: string;
  type: CredentialType;
  data: Record<string, any>;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Execution
export enum ExecutionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export interface Execution {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  startedAt: Date;
  finishedAt?: Date;
  triggerData?: any;
  nodeExecutions: NodeExecution[];
  error?: string;
}

export interface NodeExecution {
  nodeId: string;
  status: ExecutionStatus;
  startedAt: Date;
  finishedAt?: Date;
  input?: any;
  output?: any;
  error?: string;
}

// User
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

// API Request/Response Types
export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  nodes?: WorkflowNode[];
  edges?: WorkflowEdge[];
}

export interface CreateCredentialRequest {
  name: string;
  type: CredentialType;
  data: Record<string, any>;
}

export interface ExecuteWorkflowRequest {
  workflowId: string;
  triggerData?: any;
}

// Action Configurations
export interface TelegramActionConfig {
  chatId: string;
  message: string;
  parseMode?: 'Markdown' | 'HTML';
}

export interface EmailActionConfig {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface LLMActionConfig {
  provider: LLMProvider;
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

// Trigger Configurations
export interface WebhookTriggerConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
}

export interface CronTriggerConfig {
  expression: string;
  timezone?: string;
}

// Webhook Event
export interface WebhookEvent {
  workflowId: string;
  method: string;
  path: string;
  headers: Record<string, string>;
  query: Record<string, any>;
  body: any;
}

// Job Queue Types
export interface JobPayload {
  executionId: string;
  workflowId: string;
  nodeId: string;
  actionType: ActionType;
  config: any;
  credentialId?: string;
  previousOutputs: Record<string, any>;
}
