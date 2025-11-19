import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../errors/httpErrors';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  let statusCode = 500;
  let message = 'Internal server error';

  if (err instanceof HttpError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof Error && err.message.includes('E11000')) {
    statusCode = 409;
    message = 'Product with this title already exists';
  } else if (err instanceof Error) {
    message = err.message;
  }

  res.status(statusCode).json({ message });
}
