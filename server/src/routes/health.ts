import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRouter = Router();

const READY_STATE: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

healthRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    db: READY_STATE[mongoose.connection.readyState] ?? 'unknown',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
