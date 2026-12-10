import * as adminService from '../services/adminService.js';
import { toSafeUser } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const overview = asyncHandler(async (req, res) => {
  const data = await adminService.getAdminOverview(req.query);
  res.status(200).json({ user: toSafeUser(req.user), ...data });
});

export const toggleStatus = asyncHandler(async (req, res) => {
  const result = await adminService.toggleUserStatus(req.user.id, req.params.id);
  res.status(200).json(result);
});

export const removeUser = asyncHandler(async (req, res) => {
  const result = await adminService.deleteUserByAdmin(req.user.id, req.params.id);
  res.status(200).json(result);
});
