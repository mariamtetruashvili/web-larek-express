import { Router } from 'express';
import {
  login, register, logout, refreshAccessToken, getCurrentUser,
} from '../controllers/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);
router.get('/token', refreshAccessToken);
router.get('/user', getCurrentUser);

export default router;
