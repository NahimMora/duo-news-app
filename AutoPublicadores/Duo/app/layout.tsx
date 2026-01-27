import type { Metadata } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { BreakingNewsBar } from '@/components/layout/BreakingNewsBar';
import { Footer } from '@/components/layout/Footer';
import { menuItems, breakingNews } from '@/lib/mock-data';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TO.NEWS - Breaking News and Latest Stories',
  description: 'Stay informed with the latest news, breaking stories, and in-depth analysis from around the world.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${montserrat.variable} font-sans antialiased`}>
        <Header menuItems={menuItems} />
        <BreakingNewsBar items={breakingNews} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
