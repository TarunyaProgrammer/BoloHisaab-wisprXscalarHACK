import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { createIntentService } from './services/intent/index.ts';
import { createIntentRouter } from './routes/intent.ts';
import customersRouter from './routes/customers.ts';
import productsRouter from './routes/products.ts';
import invoicesRouter from './routes/invoices.ts';
import paymentsRouter from './routes/payments.ts';
import settingsRouter from './routes/settings.ts';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const intentService = createIntentService();

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin.startsWith('http://localhost') ||
        origin.endsWith('.vercel.app') ||
        (process.env.CORS_ORIGIN && origin === process.env.CORS_ORIGIN)
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    mode: intentService.mode,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/intent', createIntentRouter(intentService));
app.use('/api/customers', customersRouter);
app.use('/api/products', productsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/settings', settingsRouter);

interface HttpError extends Error {
  statusCode?: number;
  status?: number;
}

app.use((err: HttpError, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);
  const candidateStatus = err.statusCode ?? err.status;
  const status = candidateStatus && candidateStatus >= 400 && candidateStatus <= 599
    ? candidateStatus
    : 500;
  if (status >= 500) {
    console.error('[api error]', err);
  }
  res.status(status).json({
    error: status >= 500 ? 'The server encountered an internal error.' : err.message || 'The request was rejected.',
  });
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`BoloHisaab API running on port ${port}`);
    console.log(`Intent mode: ${intentService.mode}`);
  });
}

export default app;
