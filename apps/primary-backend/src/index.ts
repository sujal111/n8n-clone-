import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import workflowRoutes from './routes/workflows';
import credentialRoutes from './routes/credentials';
import executionRoutes from './routes/executions';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/workflows', workflowRoutes);
app.use('/api/credentials', credentialRoutes);
app.use('/api/executions', executionRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'primary-backend' });
});

app.listen(PORT, () => {
  console.log(`🚀 Primary Backend running on http://localhost:${PORT}`);
});
