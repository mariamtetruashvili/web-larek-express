import { Router } from 'express';
import { celebrate } from 'celebrate';
import {
  login, register, logout, refreshAccessToken, getCurrentUser,
} from '../controllers/auth';
import { registerValidator, loginValidator } from '../../validators/authValidator';

const router = Router();

router.post('/register', celebrate(registerValidator), register);
router.post('/login', celebrate(loginValidator), login);
router.get('/logout', logout);
router.get('/token', refreshAccessToken);
router.get('/user', getCurrentUser);

export default router;
