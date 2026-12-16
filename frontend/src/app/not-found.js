import Navbar from '../components/Navbar';
import NotFoundShowcase from '../components/NotFoundShowcase';

export const metadata = {
  title: 'Sahifa topilmadi (404) | Nasiya Daftar',
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col">
        <NotFoundShowcase />
      </main>
    </>
  );
}
