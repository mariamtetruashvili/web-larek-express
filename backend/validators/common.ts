import { Joi, Segments } from 'celebrate';

export const validateObjectId = {
  [Segments.PARAMS]: Joi.object().keys({
    productId: Joi.string().hex().length(24).required(),
  }),
};
