import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Movie Matcher',
  description: 'Find movies everyone wants to watch together',
  keywords: ['movies', 'group', 'watch', 'matcher', 'streaming'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-gray-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
