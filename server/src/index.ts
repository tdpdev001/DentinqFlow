import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { healthRouter } from './routes/health.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dentiqflow';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '32kb' }));

app.use('/api', healthRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log(`[db] connected to ${MONGODB_URI}`);

  app.listen(PORT, () => {
    console.log(`[api] listening on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('[api] failed to start', error);
  process.exit(1);
});
