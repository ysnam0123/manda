import type { Metadata } from 'next';
import './globals.css';
import './root.css';
import localFont from 'next/font/local';

const riaSans = localFont({
  src: [
    {
      path: '../../public/fonts/RiaSans-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/RiaSans-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../../public/fonts/RiaSans-ExtraBold.woff2',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-ria-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '만다라트 - Mandalart',
  description: '목표를 체계적으로 관리하는 만다라트 플래너',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={`${riaSans.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-gray-50">{children}</body>
    </html>
  );
}
