import {
  Workflow,
  Credential,
  Execution,
  User,
  WorkflowNode,
  WorkflowEdge,
} from '@n8n-clone/types';

// In-memory storage
class InMemoryDB {
  private workflows: Map<string, Workflow> = new Map();
  private credentials: Map<string, Credential> = new Map();
  private executions: Map<string, Execution> = new Map();
  private users: Map<string, User> = new Map();
  private webhookMappings: Map<string, string> = new Map(); // path -> workflowId

  constructor() {
    // Create a default user
    const defaultUser: User = {
      id: 'user-1',
      email: 'demo@example.com',
      name: 'Demo User',
      createdAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  // User methods
  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  getUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date(),
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  // Workflow methods
  getWorkflow(id: string): Workflow | undefined {
    return this.workflows.get(id);
  }

  getWorkflowsByUser(userId: string): Workflow[] {
    return Array.from(this.workflows.values()).filter(
      (w) => w.userId === userId
    );
  }

  createWorkflow(
    data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>
  ): Workflow {
    const workflow: Workflow = {
      ...data,
      id: `workflow-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.workflows.set(workflow.id, workflow);

    // Register webhook if exists
    const webhookNode = workflow.nodes.find(
      (n) => n.type === 'trigger' && n.data.triggerType === 'WEBHOOK'
    );
    if (webhookNode && webhookNode.data.config?.path) {
      this.webhookMappings.set(webhookNode.data.config.path, workflow.id);
    }

    return workflow;
  }

  updateWorkflow(
    id: string,
    data: Partial<Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>>
  ): Workflow | undefined {
    const workflow = this.workflows.get(id);
    if (!workflow) return undefined;

    const updated: Workflow = {
      ...workflow,
      ...data,
      updatedAt: new Date(),
    };
    this.workflows.set(id, updated);

    // Update webhook mapping if changed
    if (data.nodes) {
      const webhookNode = updated.nodes.find(
        (n) => n.type === 'trigger' && n.data.triggerType === 'WEBHOOK'
      );
      if (webhookNode && webhookNode.data.config?.path) {
        // Remove old mapping
        for (const [path, wfId] of this.webhookMappings.entries()) {
          if (wfId === id) {
            this.webhookMappings.delete(path);
          }
        }
        // Add new mapping
        this.webhookMappings.set(webhookNode.data.config.path, id);
      }
    }

    return updated;
  }

  deleteWorkflow(id: string): boolean {
    // Remove webhook mappings
    for (const [path, wfId] of this.webhookMappings.entries()) {
      if (wfId === id) {
        this.webhookMappings.delete(path);
      }
    }
    return this.workflows.delete(id);
  }

  getWorkflowByWebhookPath(path: string): Workflow | undefined {
    const workflowId = this.webhookMappings.get(path);
    return workflowId ? this.workflows.get(workflowId) : undefined;
  }

  // Credential methods
  getCredential(id: string): Credential | undefined {
    return this.credentials.get(id);
  }

  getCredentialsByUser(userId: string): Credential[] {
    return Array.from(this.credentials.values()).filter(
      (c) => c.userId === userId
    );
  }

  createCredential(
    data: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>
  ): Credential {
    const credential: Credential = {
      ...data,
      id: `cred-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.credentials.set(credential.id, credential);
    return credential;
  }

  updateCredential(
    id: string,
    data: Partial<Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>>
  ): Credential | undefined {
    const credential = this.credentials.get(id);
    if (!credential) return undefined;

    const updated: Credential = {
      ...credential,
      ...data,
      updatedAt: new Date(),
    };
    this.credentials.set(id, updated);
    return updated;
  }

  deleteCredential(id: string): boolean {
    return this.credentials.delete(id);
  }

  // Execution methods
  getExecution(id: string): Execution | undefined {
    return this.executions.get(id);
  }

  getExecutionsByWorkflow(workflowId: string): Execution[] {
    return Array.from(this.executions.values())
      .filter((e) => e.workflowId === workflowId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }

  createExecution(data: Omit<Execution, 'id'>): Execution {
    const execution: Execution = {
      ...data,
      id: `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    this.executions.set(execution.id, execution);
    return execution;
  }

  updateExecution(
    id: string,
    data: Partial<Omit<Execution, 'id'>>
  ): Execution | undefined {
    const execution = this.executions.get(id);
    if (!execution) return undefined;

    const updated: Execution = {
      ...execution,
      ...data,
    };
    this.executions.set(id, updated);
    return updated;
  }

  getAllExecutions(): Execution[] {
    return Array.from(this.executions.values()).sort(
      (a, b) => b.startedAt.getTime() - a.startedAt.getTime()
    );
  }
}

// Export singleton instance
export const db = new InMemoryDB();
