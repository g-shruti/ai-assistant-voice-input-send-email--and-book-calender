import express from 'express';
import cors from 'cors';
import assistantRoutes from './routes/assistant.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', assistantRoutes);

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(errorMiddleware);

export default app;
