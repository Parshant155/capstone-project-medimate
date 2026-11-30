import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';

const signAccess = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
const signRefresh = (u) => jwt.sign({ id: u._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
const hash = (t) => crypto.createHash('sha256').update(t).digest('hex'); // refresh tokens are stored hashed

async function issueTokens(user) {
  const accessToken = signAccess(user);
  const refreshToken = signRefresh(user);
  await User.updateOne({ _id: user._id }, { $push: { refreshTokens: { $each: [hash(refreshToken)], $slice: -5 } } });
  return { accessToken, refreshToken };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'patient', age } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');
  if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  if (!['patient', 'caregiver'].includes(role)) throw new ApiError(400, 'Role must be patient or caregiver');
  const user = await User.create({ name, email, password, role, age });
  res.status(201).json({ user, ...(await issueTokens(user)) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user || !user.password || !(await user.comparePassword(password || ''))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  res.json({ user, ...(await issueTokens(user)) });
});

// Refresh-token rotation: old token is removed, a new pair is issued
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token required');
  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Refresh token invalid or expired');
  }
  const user = await User.findById(payload.id).select('+refreshTokens');
  if (!user || !user.refreshTokens.includes(hash(refreshToken))) throw new ApiError(401, 'Refresh token revoked');
  await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: hash(refreshToken) } });
  res.json(await issueTokens(user));
});

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) await User.updateOne({ _id: req.user._id }, { $pull: { refreshTokens: hash(refreshToken) } });
  res.json({ message: 'Logged out' });
});

export const me = (req, res) => res.json(req.user);
