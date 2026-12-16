import { Plus_Jakarta_Sans } from 'next/font/google';
import MotionRoot from '../components/MotionRoot';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata = {
  title: 'Nasiya Daftar — Do‘konlar uchun tartibli qarz hisobi',
  description: 'Do‘konlar uchun mijozlar qarzi hisobi va Telegram eslatma boti.',
  keywords: ['nasiya daftar', 'qarz hisobi', 'dokon', 'telegram bot'],
  icons: {
    icon: '/logo.svg',
  },
};

const THEME_INIT_SCRIPT =
  "try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${jakarta.className} min-h-screen flex flex-col bg-canvasLight dark:bg-canvasDark`}>
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}
