import express, { RequestHandler } from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import cookieParser from 'cookie-parser';
import { errors } from 'celebrate';
import productRoutes from './routes/products';
import orderRoutes from './routes/order';
import { requestLogger, errorLogger } from '../middlewares/logger';
import { errorHandler } from '../middlewares/errorHandler';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';
import cors from 'cors';

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser() as unknown as RequestHandler);

app.use(express.static(path.join(__dirname, 'public')));

app.use(requestLogger as any);
app.use(cors());
app.use('/product', productRoutes);
app.use('/order', orderRoutes);
app.use('/auth', authRoutes);
app.use('/upload', uploadRoutes);
app.use(errors() as any);

app.use(errorLogger as any);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
const DB_ADDRESS = process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek';

mongoose
  .connect(DB_ADDRESS)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log('MongoDB connection error:', err));

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
