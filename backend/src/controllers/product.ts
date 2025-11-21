import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import Product from '../models/product';

const TEMP_DIR = path.join(__dirname, '..', 'uploads', 'temp');
const PERMANENT_DIR = path.join(__dirname, '..', 'uploads', 'images');

const moveFileToPermanent = (fileObj: { fileName: string, originalName: string }) => {
  const tempPath = path.join(TEMP_DIR, path.basename(fileObj.fileName));
  const permPath = path.join(PERMANENT_DIR, path.basename(fileObj.fileName));

  if (fs.existsSync(tempPath)) fs.renameSync(tempPath, permPath);
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title, description, category, price, image,
    } = req.body;

    if (image) moveFileToPermanent(image);

    const product = await Product.create({
      title, description, category, price, image,
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const updateData = req.body;

    if (updateData.image) moveFileToPermanent(updateData.image);

    const product = await Product.findByIdAndUpdate(productId, updateData, { new: true });
    if (!product) throw new Error('Product not found');

    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const product = await Product.findByIdAndDelete(productId);
    if (!product) throw new Error('Product not found');

    if (product.image) {
      const imgPath = path.join(PERMANENT_DIR, path.basename(product.image.fileName));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
};
