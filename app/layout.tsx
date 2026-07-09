import type { Metadata } from 'next';
import { Noto_Serif, Noto_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const displayFont = Noto_Serif({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const sansFont = Noto_Sans({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
});

const monoFont = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Хуулийн төсөл үнэлэх систем',
  description:
    'Засгийн газар, Ерөнхийлөгч, УИХ-ын гишүүдийн боловсруулж буй болон өргөн мэдүүлсэн хуулийн төслүүдийг иргэдэд нээлттэй харуулж, зүйл заалт тус бүрд санал, сэтгэгдэл өгөх систем.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
