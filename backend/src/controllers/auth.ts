import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import ms from 'ms';
import User from '../models/user';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  HttpError,
} from '../../errors/httpErrors';

const ACCESS_EXPIRE = process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m';
const REFRESH_EXPIRE = process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d';

const msToNumber = (value: string): number => {
  const msFunc = ms as (value: string) => number | undefined;
  const result = msFunc(value);
  if (result === undefined) {
    throw new Error(`Invalid time value: "${value}"`);
  }
  return result;
};

const generateTokens = (_id: string) => {
  const payload = { _id };
  const secret = process.env.JWT_SECRET || 'secret';

  const accessToken = jwt.sign(payload, secret, { expiresIn: ACCESS_EXPIRE } as SignOptions);
  const refreshToken = jwt.sign(payload, secret, { expiresIn: REFRESH_EXPIRE } as SignOptions);

  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) throw new BadRequestError('Email and password required');

    const exists = await User.findOne({ email });
    if (exists) throw new ConflictError('User already exists');

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name || 'Ё-мое',
      email,
      password: hash,
    });

    const { accessToken, refreshToken } = generateTokens(user._id.toString());

    user.tokens = [{ token: refreshToken }];
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: msToNumber(REFRESH_EXPIRE),
      path: '/',
    });

    return res.json({
      success: true,
      accessToken,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password +tokens');

    if (!user) throw new BadRequestError('Invalid email or password');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new BadRequestError('Invalid email or password');

    const { accessToken, refreshToken } = generateTokens(user._id.toString());

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: msToNumber(REFRESH_EXPIRE),
      path: '/',
    });

    return res.json({
      success: true,
      accessToken,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;

    if (!header) throw new BadRequestError('No token');

    const token = header.replace('Bearer ', '');
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { _id: string };

    const user = await User.findById(payload._id);
    if (!user) throw new NotFoundError('User not found');

    res.json({
      success: true,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refreshAccessToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) throw new BadRequestError('No refresh token');

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { _id: string };

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) throw new NotFoundError('User not found');

    const exists = user.tokens.find((t) => t.token === token);
    if (!exists) throw new HttpError('Token expired or invalid', 401);

    const { accessToken, refreshToken } = generateTokens(user._id.toString());

    user.tokens = user.tokens.filter((t) => t.token !== token);
    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: msToNumber(REFRESH_EXPIRE),
      path: '/',
    });

    return res.json({
      success: true,
      accessToken,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) throw new BadRequestError('No refresh token');

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { _id: string };

    const user = await User.findById(payload._id).select('+tokens');
    if (!user) throw new NotFoundError('User not found');

    user.tokens = user.tokens.filter((t) => t.token !== token);
    await user.save();

    res.cookie('refreshToken', '', {
      httpOnly: true,
      expires: new Date(0),
      path: '/',
    });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
