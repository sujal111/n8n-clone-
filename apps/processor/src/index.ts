import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { db } from '@n8n-clone/db';
import { jobQueue } from '@n8n-clone/queue';
import {
  ExecutionStatus,
  TriggerType,
  ActionType,
  Execution,
  NodeExecution,
} from '@n8n-clone/types';
import { setupCronJobs } from './cron';
import { interpolateVariables } from './utils';

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Execute workflow endpoint
app.post('/execute', async (req, res) => {
  const { workflowId, triggerData } = req.body;

  console.log(`⚙️  Executing workflow: ${workflowId}`);

  const workflow = db.getWorkflow(workflowId);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  // Create execution record
  const execution: Execution = db.createExecution({
    workflowId,
    status: ExecutionStatus.RUNNING,
    startedAt: new Date(),
    triggerData,
    nodeExecutions: [],
  });

  // Start async execution
  executeWorkflow(execution.id, workflow.id, triggerData).catch((error) => {
    console.error('Workflow execution error:', error);
  });

  res.json({ executionId: execution.id, status: 'started' });
});

// Manual trigger endpoint
app.post('/trigger/manual/:workflowId', async (req, res) => {
  const { workflowId } = req.params;
  const triggerData = req.body;

  console.log(`🖱️  Manual trigger for workflow: ${workflowId}`);

  const workflow = db.getWorkflow(workflowId);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  // Create execution record
  const execution: Execution = db.createExecution({
    workflowId,
    status: ExecutionStatus.RUNNING,
    startedAt: new Date(),
    triggerData,
    nodeExecutions: [],
  });

  // Start async execution
  executeWorkflow(execution.id, workflow.id, triggerData).catch((error) => {
    console.error('Workflow execution error:', error);
  });

  res.json({ executionId: execution.id, status: 'started' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'processor' });
});

// Workflow execution logic
async function executeWorkflow(
  executionId: string,
  workflowId: string,
  triggerData: any
) {
  const workflow = db.getWorkflow(workflowId);
  if (!workflow) {
    throw new Error('Workflow not found');
  }

  const execution = db.getExecution(executionId);
  if (!execution) {
    throw new Error('Execution not found');
  }

  try {
    // Build execution graph
    const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
    const edgeMap = new Map<string, string[]>();

    // Build adjacency list
    workflow.edges.forEach((edge) => {
      if (!edgeMap.has(edge.source)) {
        edgeMap.set(edge.source, []);
      }
      edgeMap.get(edge.source)!.push(edge.target);
    });

    // Find trigger node
    const triggerNode = workflow.nodes.find((n) => n.type === 'trigger');
    if (!triggerNode) {
      throw new Error('No trigger node found');
    }

    // Store outputs from each node
    const nodeOutputs: Record<string, any> = {
      [triggerNode.id]: triggerData,
    };

    // Execute trigger node
    const triggerExecution: NodeExecution = {
      nodeId: triggerNode.id,
      status: ExecutionStatus.SUCCESS,
      startedAt: new Date(),
      finishedAt: new Date(),
      input: triggerData,
      output: triggerData,
    };

    execution.nodeExecutions.push(triggerExecution);
    db.updateExecution(executionId, { nodeExecutions: execution.nodeExecutions });

    // BFS execution
    const queue: string[] = edgeMap.get(triggerNode.id) || [];
    const visited = new Set<string>([triggerNode.id]);

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);

      const node = nodeMap.get(nodeId);
      if (!node) continue;

      // Execute action node
      if (node.type === 'action') {
        const nodeExecution: NodeExecution = {
          nodeId: node.id,
          status: ExecutionStatus.RUNNING,
          startedAt: new Date(),
          input: node.data.config,
        };

        execution.nodeExecutions.push(nodeExecution);
        db.updateExecution(executionId, {
          nodeExecutions: execution.nodeExecutions,
        });

        try {
          // Interpolate variables in config
          const interpolatedConfig = interpolateVariables(
            node.data.config,
            nodeOutputs
          );

          // Add job to queue
          await jobQueue.addJob({
            executionId,
            workflowId,
            nodeId: node.id,
            actionType: node.data.actionType,
            config: interpolatedConfig,
            credentialId: node.data.credentialId,
            previousOutputs: nodeOutputs,
          });

          // For now, mark as success (worker will update)
          const idx = execution.nodeExecutions.findIndex(
            (ne) => ne.nodeId === nodeId
          );
          if (idx !== -1) {
            execution.nodeExecutions[idx].status = ExecutionStatus.SUCCESS;
            execution.nodeExecutions[idx].finishedAt = new Date();
            execution.nodeExecutions[idx].output = { queued: true };
            nodeOutputs[nodeId] = { queued: true };
          }

          db.updateExecution(executionId, {
            nodeExecutions: execution.nodeExecutions,
          });
        } catch (error: any) {
          const idx = execution.nodeExecutions.findIndex(
            (ne) => ne.nodeId === nodeId
          );
          if (idx !== -1) {
            execution.nodeExecutions[idx].status = ExecutionStatus.FAILED;
            execution.nodeExecutions[idx].finishedAt = new Date();
            execution.nodeExecutions[idx].error = error.message;
          }

          db.updateExecution(executionId, {
            nodeExecutions: execution.nodeExecutions,
            status: ExecutionStatus.FAILED,
            finishedAt: new Date(),
            error: error.message,
          });

          throw error;
        }
      }

      // Add next nodes to queue
      const nextNodes = edgeMap.get(nodeId) || [];
      queue.push(...nextNodes);
    }

    // Mark execution as complete
    db.updateExecution(executionId, {
      status: ExecutionStatus.SUCCESS,
      finishedAt: new Date(),
    });

    console.log(`✅ Workflow execution completed: ${executionId}`);
  } catch (error: any) {
    console.error(`❌ Workflow execution failed: ${executionId}`, error);
    db.updateExecution(executionId, {
      status: ExecutionStatus.FAILED,
      finishedAt: new Date(),
      error: error.message,
    });
  }
}

// Setup cron jobs
setupCronJobs();

app.listen(PORT, () => {
  console.log(`⚙️  Processor running on http://localhost:${PORT}`);
});
