import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../errors/httpErrors';

interface AuthRequest extends Request {
  user?: { _id: string };
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;
  const secret = process.env.JWT_SECRET || 'secret';

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new HttpError('Authentication required. (No token)', 401));
  }

  const token = authorization.replace('Bearer ', '');

  try {
    const payload = jwt.verify(token, secret) as { _id: string };


    req.user = { _id: payload._id };
    next();
  } catch (err) {
    return next(new HttpError('Authentication required. (Invalid token)', 401));
  }
};