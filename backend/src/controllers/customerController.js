import { toSafeUser } from '../services/authService.js';
import * as customerService from '../services/customerService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const data = await customerService.listCustomers(req.user.id, req.query);
  res.status(200).json({ user: toSafeUser(req.user), ...data });
});

export const getOne = asyncHandler(async (req, res) => {
  const data = await customerService.getCustomerById(req.user.id, req.params.id);
  res.status(200).json({ user: toSafeUser(req.user), ...data });
});

export const create = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(req.user.id, req.body);
  res.status(201).json({ customer });
});

export const update = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomer(req.user.id, req.params.id, req.body);
  res.status(200).json({ customer });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await customerService.deleteCustomer(req.user.id, req.params.id);
  res.status(200).json(result);
});

export const remind = asyncHandler(async (req, res) => {
  const result = await customerService.sendCustomerReminder(req.user.id, req.params.id, req.body);
  res.status(200).json(result);
});
