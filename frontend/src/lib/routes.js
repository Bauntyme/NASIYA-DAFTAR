export function getHomeRouteForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'customer') return '/my-debts';
  return '/dashboard';
}

export function getRoleLabel(role) {
  if (role === 'admin') return 'Admin';
  if (role === 'customer') return 'Mijoz';
  return 'Sotuvchi';
}
