import * as debtService from '../services/debtService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const debt = await debtService.createDebt(req.user.id, req.body);
  res.status(201).json({ debt });
});

export const update = asyncHandler(async (req, res) => {
  const debt = await debtService.updateDebt(req.user.id, req.params.id, req.body);
  res.status(200).json({ debt });
});

export const pay = asyncHandler(async (req, res) => {
  const debt = await debtService.recordDebtPayment(req.user.id, req.params.id, req.body);
  res.status(200).json({ debt });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await debtService.deleteDebt(req.user.id, req.params.id);
  res.status(200).json(result);
});
