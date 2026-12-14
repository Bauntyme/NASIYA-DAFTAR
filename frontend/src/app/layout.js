import { Plus_Jakarta_Sans } from 'next/font/google';
import MotionRoot from '../components/MotionRoot';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata = {
  title: 'Nasiya Daftar',
  description: 'Do‘konlar uchun mijozlar qarzi hisobi va Telegram eslatma boti.',
  keywords: ['nasiya daftar', 'qarz hisobi', 'dokon', 'telegram bot'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body className={`${jakarta.className} min-h-screen flex flex-col`}>
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
