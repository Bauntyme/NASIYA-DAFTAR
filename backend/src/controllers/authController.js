import * as authService from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requestCode = asyncHandler(async (req, res) => {
  const result = await authService.requestRegisterCode(req.body);
  res.status(200).json(result);
});

export const verifyRegister = asyncHandler(async (req, res) => {
  const result = await authService.verifyAndRegister(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.status(200).json(result);
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ user: authService.toSafeUser(req.user) });
});
