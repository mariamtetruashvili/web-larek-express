import mongoose, { Schema, Document } from 'mongoose';
import { promises as fs } from 'fs';
import path from 'path';

export interface IProduct extends Document {
  title: string;
  image: { fileName: string; originalName: string };
  category: string;
  description?: string;
  price?: number | null;
}

const productSchema: Schema<IProduct> = new Schema({
  title: {
    type: String,
    required: true,
    unique: true,
    minlength: 2,
    maxlength: 30,
  },
  image: {
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
  },
  category: { type: String, required: true },
  description: { type: String },
  price: { type: Number, default: null },
});

const finalDir = path.join(__dirname, '..', '..', 'public', 'images');

productSchema.post('findOneAndDelete', async function (doc: IProduct | null) {
  if (doc && doc.image && doc.image.fileName) {
    const fileName = path.basename(doc.image.fileName);
    const filePath = path.join(finalDir, fileName);

    try {
      await fs.unlink(filePath);
      console.log(`[Product Model Hook] Deleted file: ${filePath}`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error(`[Product Model Hook] Error deleting file: ${filePath}`, err);
      }
    }
  }
});

export default mongoose.model<IProduct>('product', productSchema);
