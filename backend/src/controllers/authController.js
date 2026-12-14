import * as authService from '../services/authService.js';

export async function requestCode(req, res, next) {
  try {
    const result = await authService.requestRegisterCode(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyRegister(req, res, next) {
  try {
    const result = await authService.verifyAndRegister(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    res.status(200).json({ user: authService.toSafeUser(req.user) });
  } catch (err) {
    next(err);
  }
}
