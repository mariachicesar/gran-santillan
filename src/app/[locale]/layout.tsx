import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Cormorant_Garamond, Inter, Pinyon_Script } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFab } from '@/components/layout/WhatsAppFab';
import { AgeGate } from '@/components/layout/AgeGate';
import { ConsentBanner } from '@/components/layout/ConsentBanner';
import { Analytics } from '@vercel/analytics/next';
import { siteUrl } from '@/lib/site';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
});
const script = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--font-script' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-inter' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return {
    metadataBase: new URL(siteUrl()),
    title: t('metaTitle'),
    description: t('metaDescription'),
    openGraph: {
      siteName: 'El Gran Santillán',
      type: 'website',
      locale: locale === 'es' ? 'es_MX' : 'en_US',
      images: [{ url: '/brand/banner.jpeg', width: 960, height: 640, alt: 'El Gran Santillán' }],
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${cormorant.variable} ${inter.variable} ${script.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-noche text-crema">
        <NextIntlClientProvider>
          <Header />
          {children as ReactNode}
          <Footer />
          <WhatsAppFab />
          <AgeGate />
          <ConsentBanner />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
