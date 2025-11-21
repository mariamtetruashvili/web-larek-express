import { Router } from 'express';
import Product from '../models/product';
import { createProduct, updateProduct, deleteProduct } from '../controllers/product';
import { auth } from '../../middlewares/auth';
import { celebrate } from 'celebrate';
import { createProductValidator } from '../../validators/productValidator';
import { validateObjectId } from '../../validators/common';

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

router.post('/', auth, celebrate(createProductValidator), createProduct);

router.patch(
  '/:productId',
  auth,
  celebrate(validateObjectId),
  celebrate(createProductValidator),
  updateProduct,
);

router.delete(
  '/:productId',
  auth,
  celebrate(validateObjectId),
  deleteProduct,
);

export default router;
