import { Router } from 'express';
import { db } from '@n8n-clone/db';
import { CreateCredentialRequest } from '@n8n-clone/types';

const router = Router();

// Get all credentials for user
router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'user-1';
  const credentials = db.getCredentialsByUser(userId);
  res.json(credentials);
});

// Get single credential
router.get('/:id', (req, res) => {
  const credential = db.getCredential(req.params.id);
  if (!credential) {
    return res.status(404).json({ error: 'Credential not found' });
  }
  res.json(credential);
});

// Create credential
router.post('/', (req, res) => {
  const userId = req.headers['x-user-id'] as string || 'user-1';
  const data: CreateCredentialRequest = req.body;

  const credential = db.createCredential({
    ...data,
    userId,
  });

  res.status(201).json(credential);
});

// Update credential
router.put('/:id', (req, res) => {
  const data = req.body;
  const credential = db.updateCredential(req.params.id, data);

  if (!credential) {
    return res.status(404).json({ error: 'Credential not found' });
  }

  res.json(credential);
});

// Delete credential
router.delete('/:id', (req, res) => {
  const deleted = db.deleteCredential(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Credential not found' });
  }
  res.status(204).send();
});

export default router;
