import * as debtService from '../services/debtService.js';

export async function create(req, res, next) {
  try {
    const debt = await debtService.createDebt(req.user.id, req.body);
    res.status(201).json({ debt });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const debt = await debtService.updateDebt(req.user.id, req.params.id, req.body);
    res.status(200).json({ debt });
  } catch (err) {
    next(err);
  }
}

export async function pay(req, res, next) {
  try {
    const debt = await debtService.recordDebtPayment(req.user.id, req.params.id, req.body);
    res.status(200).json({ debt });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await debtService.deleteDebt(req.user.id, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
