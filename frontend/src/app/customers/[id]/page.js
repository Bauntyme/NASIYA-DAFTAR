import { notFound, redirect } from 'next/navigation';
import CustomerDetailClient from '../../../components/CustomerDetailClient';
import Navbar from '../../../components/Navbar';
import { getHomeRouteForRole } from '../../../lib/routes';
import { getSessionToken, serverFetch, tryGetCurrentUser } from '../../../lib/serverApi';

export const metadata = {
  title: 'Mijoz qarzlari | Nasiya Daftar',
};

export default async function CustomerDetailPage({ params }) {
  const token = await getSessionToken();
  if (!token) {
    redirect('/login');
  }

  const { id } = await params;
  const res = await serverFetch(`/customers/${id}`, token);

  if (res.status === 401) {
    redirect('/login');
  }

  if (res.status === 403) {
    const currentUser = await tryGetCurrentUser(token);
    if (!currentUser) {
      redirect('/login');
    }
    redirect(getHomeRouteForRole(currentUser.role));
  }

  if (res.status === 404) {
    notFound();
  }

  const user = res.ok ? res.data.user : await tryGetCurrentUser(token);
  if (!user) {
    redirect('/login');
  }

  return (
    <>
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <CustomerDetailClient
          token={token}
          initialCustomer={res.ok ? res.data.customer : null}
          initialDebts={res.ok ? res.data.debts : []}
          initialError={res.ok ? '' : res.data?.message || 'Mijoz topilmadi'}
        />
      </main>
    </>
  );
}
