import { redirect } from 'next/navigation';
import AuthForm from '../../components/AuthForm';
import { getHomeRouteForRole } from '../../lib/routes';
import { getSessionToken, tryGetCurrentUser } from '../../lib/serverApi';

export const metadata = {
  title: 'Kirish | Nasiya Daftar',
};

export default async function LoginPage() {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);
  if (user) {
    redirect(getHomeRouteForRole(user.role));
  }

  return (
    <main className="auth-page"><AuthForm mode="login" /></main>
  );
}
