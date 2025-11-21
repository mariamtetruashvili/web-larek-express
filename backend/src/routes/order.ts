import { Router } from 'express';
import { celebrate } from 'celebrate';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import { BadRequestError } from '../../errors/httpErrors';
import { createOrderValidator } from '../../validators/orderValidator';

const router = Router();

interface OrderResponse {
  id: string;
  total: number;
}

router.post('/', celebrate(createOrderValidator), async (req, res, next) => {
  try {
    const { items, total } = req.body;

    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      return next(new BadRequestError('One or more product IDs are invalid'));
    }

    const invalidPriceProduct = products.find((p) => p.price === null);

    if (invalidPriceProduct) {
      return next(
        new BadRequestError(
          `Product "${invalidPriceProduct.title}" cannot be ordered because price is null`,
        ),
      );
    }

    const calculatedTotal = products.reduce(
      (sum, p) => sum + (p.price ?? 0),
      0,
    );

    if (calculatedTotal !== total) {
      return next(
        new BadRequestError('Total does not match sum of product prices'),
      );
    }

    const orderId = faker.string.uuid();

    const response: OrderResponse = {
      id: orderId,
      total,
    };

    return res.status(201).json(response);
  } catch (err) {
    return next(err);
  }
});

export default router;
