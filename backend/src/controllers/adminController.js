import * as adminService from '../services/adminService.js';
import { toSafeUser } from '../services/authService.js';

export async function overview(req, res, next) {
  try {
    const data = await adminService.getAdminOverview(req.query);
    res.status(200).json({ user: toSafeUser(req.user), ...data });
  } catch (err) {
    next(err);
  }
}

export async function toggleStatus(req, res, next) {
  try {
    const result = await adminService.toggleUserStatus(req.user.id, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function removeUser(req, res, next) {
  try {
    const result = await adminService.deleteUserByAdmin(req.user.id, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
