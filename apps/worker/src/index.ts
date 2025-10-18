import { jobQueue } from '@n8n-clone/queue';
import { db } from '@n8n-clone/db';
import { ActionType, JobPayload } from '@n8n-clone/types';
import { executeTelegramAction } from './actions/telegram';
import { executeEmailAction } from './actions/email';
import { executeLLMAction } from './actions/llm';

console.log('👷 Worker starting...');

// Listen for jobs
jobQueue.onJob(async (job: JobPayload) => {
  console.log(`📋 Processing job: ${job.nodeId} (${job.actionType})`);

  try {
    let output: any;

    switch (job.actionType) {
      case ActionType.TELEGRAM:
        output = await executeTelegramAction(job);
        break;
      case ActionType.EMAIL:
        output = await executeEmailAction(job);
        break;
      case ActionType.LLM:
        output = await executeLLMAction(job);
        break;
      default:
        throw new Error(`Unknown action type: ${job.actionType}`);
    }

    // Update execution with output
    const execution = db.getExecution(job.executionId);
    if (execution) {
      const nodeExecution = execution.nodeExecutions.find(
        (ne) => ne.nodeId === job.nodeId
      );
      if (nodeExecution) {
        nodeExecution.output = output;
        nodeExecution.finishedAt = new Date();
        db.updateExecution(job.executionId, {
          nodeExecutions: execution.nodeExecutions,
        });
      }
    }

    console.log(`✅ Job completed: ${job.nodeId}`);
  } catch (error: any) {
    console.error(`❌ Job failed: ${job.nodeId}`, error.message);

    // Update execution with error
    const execution = db.getExecution(job.executionId);
    if (execution) {
      const nodeExecution = execution.nodeExecutions.find(
        (ne) => ne.nodeId === job.nodeId
      );
      if (nodeExecution) {
        nodeExecution.error = error.message;
        nodeExecution.finishedAt = new Date();
        db.updateExecution(job.executionId, {
          nodeExecutions: execution.nodeExecutions,
        });
      }
    }
  }
});

console.log('👷 Worker ready and listening for jobs...');

// Keep process alive
process.on('SIGINT', () => {
  console.log('Worker shutting down...');
  process.exit(0);
});
