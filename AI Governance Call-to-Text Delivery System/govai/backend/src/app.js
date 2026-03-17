import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import callRoutes from './routes/callRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/call', callRoutes);
app.use('/api/delivery', deliveryRoutes);

app.use(errorHandler);

export default app;
