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
      <main className="hero-glow hero-dots flex flex-1 items-center px-4 py-12 sm:px-6">
        <VerifyEmailClient email={email} code={code} />
      </main>
    </>
  );
}
