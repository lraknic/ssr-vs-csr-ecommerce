import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

export const metadata: Metadata = {
  title: {
    template: '%s | TechStore',
    default: 'TechStore - Najbolji izbor informatičkih proizvoda'
  },
  description: 'Online trgovina informatičkim proizvodima',
  keywords: [
    'informatika', 'računala', 'laptopi', 'komponente', 
    'trgovina', 'hardware', 'tehnika', 'periferija'
  ],
  openGraph: {
    title: 'Techstore',
    description: 'Online trgovina informatičkim proizvodima',
    locale: 'hr_HR',
    type: 'website',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hr" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
