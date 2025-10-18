import { Router } from 'express';
import { db } from '@n8n-clone/db';
import {
  CreateWorkflowRequest,
  UpdateWorkflowRequest,
} from '@n8n-clone/types';

const router = Router();

// Get all workflows for user
router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'user-1';
  const workflows = db.getWorkflowsByUser(userId);
  res.json(workflows);
});

// Get single workflow
router.get('/:id', (req, res) => {
  const workflow = db.getWorkflow(req.params.id);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }
  res.json(workflow);
});

// Create workflow
router.post('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'user-1';
  const data: CreateWorkflowRequest = req.body;

  const workflow = db.createWorkflow({
    ...data,
    userId,
  });

  res.status(201).json(workflow);
});

// Update workflow
router.put('/:id', (req, res) => {
  const data: UpdateWorkflowRequest = req.body;
  const workflow = db.updateWorkflow(req.params.id, data);

  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  res.json(workflow);
});

// Delete workflow
router.delete('/:id', (req, res) => {
  const deleted = db.deleteWorkflow(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Workflow not found' });
  }
  res.status(204).send();
});

export default router;
