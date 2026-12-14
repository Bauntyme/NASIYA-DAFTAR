import { redirect } from 'next/navigation';
import AuthForm from '../../components/AuthForm';
import Navbar from '../../components/Navbar';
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
    <>
      <Navbar />
      <main className="hero-glow hero-dots flex flex-1 items-center px-4 py-12 sm:px-6">
        <AuthForm mode="login" />
      </main>
    </>
  );
}
