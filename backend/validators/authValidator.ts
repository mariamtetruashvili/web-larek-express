import { Joi, Segments } from 'celebrate';

export const registerValidator = {
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      'string.empty': 'Email is required',
      'string.email': 'Invalid email format',
    }),
    password: Joi.string().min(6).required().messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 6 characters',
    }),
    name: Joi.string().min(2).max(30).optional().messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name must be at most 30 characters',
    }),
  }),
};

export const loginValidator = {
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      'string.empty': 'Email is required',
      'string.email': 'Invalid email format',
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required',
    }),
  }),
};
