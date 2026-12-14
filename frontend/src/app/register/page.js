import { redirect } from 'next/navigation';
import AuthForm from '../../components/AuthForm';
import Navbar from '../../components/Navbar';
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
    <>
      <Navbar />
      <main className="hero-glow hero-dots flex flex-1 items-center px-4 py-12 sm:px-6">
        <AuthForm mode="register" initialRole={initialRole} />
      </main>
    </>
  );
}
