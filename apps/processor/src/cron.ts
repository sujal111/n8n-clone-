import cron from 'node-cron';
import { db } from '@n8n-clone/db';
import { TriggerType, ExecutionStatus } from '@n8n-clone/types';
import axios from 'axios';

const PROCESSOR_URL = process.env.PROCESSOR_URL || 'http://localhost:3003';
const cronJobs = new Map<string, cron.ScheduledTask>();

export function setupCronJobs() {
  console.log('🕐 Setting up cron jobs...');

  // Check for cron workflows every minute
  cron.schedule('* * * * *', () => {
    checkAndSetupCronWorkflows();
  });
}

function checkAndSetupCronWorkflows() {
  const allWorkflows = db.getWorkflowsByUser('user-1'); // In production, check all users

  allWorkflows.forEach((workflow) => {
    const cronNode = workflow.nodes.find(
      (n) => n.type === 'trigger' && n.data.triggerType === TriggerType.CRON
    );

    if (cronNode && cronNode.data.config?.expression) {
      const jobKey = `${workflow.id}-${cronNode.id}`;
      const expression = cronNode.data.config.expression;

      // If job doesn't exist, create it
      if (!cronJobs.has(jobKey)) {
        try {
          const task = cron.schedule(expression, async () => {
            console.log(`⏰ Cron trigger fired for workflow: ${workflow.id}`);

            try {
              await axios.post(`${PROCESSOR_URL}/execute`, {
                workflowId: workflow.id,
                triggerData: {
                  timestamp: new Date().toISOString(),
                  cronExpression: expression,
                },
              });
            } catch (error: any) {
              console.error('Error triggering cron workflow:', error.message);
            }
          });

          cronJobs.set(jobKey, task);
          console.log(`✅ Cron job created: ${jobKey} (${expression})`);
        } catch (error: any) {
          console.error(`❌ Invalid cron expression: ${expression}`, error.message);
        }
      }
    }
  });

  // Clean up jobs for deleted workflows
  const activeWorkflowIds = new Set(allWorkflows.map((w) => w.id));
  for (const [jobKey, task] of cronJobs.entries()) {
    const workflowId = jobKey.split('-')[0];
    if (!activeWorkflowIds.has(workflowId)) {
      task.stop();
      cronJobs.delete(jobKey);
      console.log(`🗑️  Removed cron job: ${jobKey}`);
    }
  }
}
