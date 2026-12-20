import { redirect } from 'next/navigation';
import AuthForm from '../../components/AuthForm';
import { getHomeRouteForRole } from '../../lib/routes';
import { getSessionToken, tryGetCurrentUser } from '../../lib/serverApi';

export const metadata = {
  title: 'Ro‘yxatdan o‘tish | Nasiya Daftar',
};

export default async function RegisterPage({ searchParams }) {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);
  if (user) {
    redirect(getHomeRouteForRole(user.role));
  }

  const resolved = await searchParams;
  const initialRole = resolved?.role === 'customer' ? 'customer' : 'user';

  return (
    <main className="auth-page"><AuthForm mode="register" initialRole={initialRole} /></main>
  );
}
