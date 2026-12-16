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
      <main className="flex flex-1 items-center px-4 py-6 sm:px-6 sm:py-12">
        <AuthForm mode="login" />
      </main>
    </>
  );
}
