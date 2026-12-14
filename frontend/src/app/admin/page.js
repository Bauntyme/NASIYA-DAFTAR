import { redirect } from 'next/navigation';
import AdminClient from '../../components/AdminClient';
import Navbar from '../../components/Navbar';
import { getHomeRouteForRole } from '../../lib/routes';
import { getSessionToken, serverFetch, tryGetCurrentUser } from '../../lib/serverApi';

export const metadata = {
  title: 'Admin panel | Nasiya Daftar',
};

export default async function AdminPage() {
  const token = await getSessionToken();
  if (!token) {
    redirect('/login');
  }

  const res = await serverFetch('/admin/overview?page=1&limit=10', token);
  if (res.status === 401) {
    redirect('/login');
  }
  if (res.status === 403) {
    const currentUser = await tryGetCurrentUser(token);
    redirect(currentUser ? getHomeRouteForRole(currentUser.role) : '/login');
  }

  const user = res.ok ? res.data.user : null;
  if (!user) {
    redirect('/login');
  }

  return (
    <>
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <AdminClient
          token={token}
          initialData={res.ok ? res.data : null}
          initialError={res.ok ? '' : res.data?.message || 'Ma’lumotlarni yuklab bo‘lmadi'}
        />
      </main>
    </>
  );
}
