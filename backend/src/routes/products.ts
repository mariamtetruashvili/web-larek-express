import { Router } from 'express';
import Product from '../models/product';
import { createProduct, updateProduct, deleteProduct } from '../controllers/product';
import { auth } from '../../middlewares/auth';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find();
    res.json({
      items: products,
      total: products.length,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', auth, createProduct);
router.patch('/:productId', auth, updateProduct);
router.delete('/:productId', auth, deleteProduct);

export default router;
