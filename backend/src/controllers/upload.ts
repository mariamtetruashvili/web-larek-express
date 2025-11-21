import { Request, Response, NextFunction } from 'express';
import path from 'path';
import { BadRequestError } from '../../errors/httpErrors';

export const uploadFile = (req: Request, res: Response, next: NextFunction) => {
  try {
    const file = req.file;

    if (!file) {
      throw new BadRequestError('File not provided or invalid format.');
    }

    const fileName = `/images/${path.basename(file.path)}`;

    return res.json({
      fileName: fileName,
      originalName: file.originalname,
    });
  } catch (err) {
    next(err);
  }
};