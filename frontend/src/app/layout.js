import { Inter } from 'next/font/google';
import MotionRoot from '../components/MotionRoot';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Nasiya Daftar',
  description: 'Do‘konlar uchun mijozlar qarzi hisobi va Telegram eslatma boti.',
  keywords: ['nasiya daftar', 'qarz hisobi', 'dokon', 'telegram bot'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
