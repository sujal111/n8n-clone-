import { Router } from 'express';
import { db } from '@n8n-clone/db';

const router = Router();

// Get all executions
router.get('/', (req, res) => {
  const executions = db.getAllExecutions();
  res.json(executions);
});

// Get executions for a workflow
router.get('/workflow/:workflowId', (req, res) => {
  const executions = db.getExecutionsByWorkflow(req.params.workflowId);
  res.json(executions);
});

// Get single execution
router.get('/:id', (req, res) => {
  const execution = db.getExecution(req.params.id);
  if (!execution) {
    return res.status(404).json({ error: 'Execution not found' });
  }
  res.json(execution);
});

export default router;
