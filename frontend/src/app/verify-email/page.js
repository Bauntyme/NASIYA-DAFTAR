import Navbar from '../../components/Navbar';
import VerifyEmailClient from '../../components/VerifyEmailClient';

export const metadata = {
  title: 'Email tasdiqlash | Nasiya Daftar',
};

export default async function VerifyEmailPage({ searchParams }) {
  const resolved = await searchParams;
  const email = typeof resolved?.email === 'string' ? resolved.email : '';
  const code = typeof resolved?.code === 'string' ? resolved.code : '';

  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center px-4 py-6 sm:px-6 sm:py-12">
        <VerifyEmailClient email={email} code={code} />
      </main>
    </>
  );
}
