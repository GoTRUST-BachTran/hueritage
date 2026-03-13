import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import 'dotenv/config';

import { tourRouter } from './routes/tours.js';
import { bookingRouter } from './routes/bookings.js';
import { contactRouter } from './routes/contact.js';
import { authRouter } from './routes/auth.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3000', 10);

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/tours', tourRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/contact', contactRouter);
app.use('/api/auth', authRouter);

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Travel API running on http://localhost:${PORT}`);
});

export default app;
