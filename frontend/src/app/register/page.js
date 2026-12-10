import { redirect } from 'next/navigation';
import AuthForm from '../../components/AuthForm';
import Navbar from '../../components/Navbar';
import { getSessionToken, tryGetCurrentUser } from '../../lib/serverApi';

export const metadata = {
  title: 'Ro‘yxatdan o‘tish | Nasiya Daftar',
};

export default async function RegisterPage() {
  const token = await getSessionToken();
  const user = await tryGetCurrentUser(token);
  if (user) {
    redirect(user.role === 'admin' ? '/admin' : '/dashboard');
  }

  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center px-4 py-12 sm:px-6">
        <AuthForm mode="register" />
      </main>
    </>
  );
}
