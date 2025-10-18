import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { db } from '@n8n-clone/db';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3002;
const PROCESSOR_URL = process.env.PROCESSOR_URL || 'http://localhost:3003';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Catch-all webhook handler
app.all('/webhook/*', async (req, res) => {
  const path = req.path.replace('/webhook', '');
  
  console.log(`📥 Webhook received: ${req.method} ${path}`);

  // Find workflow by webhook path
  const workflow = db.getWorkflowByWebhookPath(path);

  if (!workflow) {
    return res.status(404).json({ error: 'Webhook not found' });
  }

  // Prepare webhook data
  const webhookData = {
    method: req.method,
    path,
    headers: req.headers,
    query: req.query,
    body: req.body,
  };

  try {
    // Trigger workflow execution via processor
    const response = await axios.post(`${PROCESSOR_URL}/execute`, {
      workflowId: workflow.id,
      triggerData: webhookData,
    });

    res.json({
      success: true,
      executionId: response.data.executionId,
      message: 'Workflow triggered successfully',
    });
  } catch (error: any) {
    console.error('Error triggering workflow:', error.message);
    res.status(500).json({
      error: 'Failed to trigger workflow',
      details: error.message,
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'hooks' });
});

app.listen(PORT, () => {
  console.log(`🪝 Webhook receiver running on http://localhost:${PORT}`);
});
