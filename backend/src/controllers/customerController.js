import { toSafeUser } from '../services/authService.js';
import * as customerService from '../services/customerService.js';

export async function list(req, res, next) {
  try {
    const data = await customerService.listCustomers(req.user.id, req.query);
    res.status(200).json({ user: toSafeUser(req.user), ...data });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const data = await customerService.getCustomerById(req.user.id, req.params.id);
    res.status(200).json({ user: toSafeUser(req.user), ...data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const customer = await customerService.createCustomer(req.user.id, req.body);
    res.status(201).json({ customer });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const customer = await customerService.updateCustomer(req.user.id, req.params.id, req.body);
    res.status(200).json({ customer });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await customerService.deleteCustomer(req.user.id, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function remind(req, res, next) {
  try {
    const result = await customerService.sendCustomerReminder(req.user.id, req.params.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function myDebts(req, res, next) {
  try {
    const data = await customerService.getMyDebts(req.user.phone, req.query);
    res.status(200).json({ user: toSafeUser(req.user), ...data });
  } catch (err) {
    next(err);
  }
}
