import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/lib/page-meta';
import { whatsappUrl } from '@/lib/whatsapp';
import { FACEBOOK_URL } from '@/components/layout/Footer';
import { TrackedAnchor } from '@/components/TrackedAnchor';

const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Morelos+52,+Tequila,+Jalisco+46400';

export async function generateMetadata({ params }: PageProps<'/[locale]/contacto'>) {
  return pageMetadata((await params).locale, 'contact', '/contacto');
}

export default async function ContactPage({ params }: PageProps<'/[locale]/contacto'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const tf = await getTranslations('footer');
  const tc = await getTranslations('common');

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14">
      <h1 className="font-display text-5xl">{t('title')}</h1>
      <p className="mt-3 text-lg text-crema/80">{t('lead')}</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-lg border border-oro/30 p-8">
          <h2 className="font-display text-3xl">WhatsApp</h2>
          <p className="text-2xl">{tf('phone')}</p>
          <TrackedAnchor
            event="whatsapp_click"
            eventProps={{ where: 'contact' }}
            href={whatsappUrl(tc('whatsappHello'))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto rounded bg-[#25d366] px-6 py-3 text-center font-semibold text-white hover:brightness-110"
          >
            {t('whatsappCta')}
          </TrackedAnchor>
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-oro/30 p-8">
          <h2 className="font-display text-3xl">{t('visitTitle')}</h2>
          <address className="not-italic text-crema/85">{tf('address')}</address>
          <p className="text-sm text-crema/65">{t('hours')}</p>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="mt-auto text-oro hover:underline">
            {t('map')} →
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="text-oro hover:underline">
            Facebook →
          </a>
        </section>
      </div>
    </main>
  );
}
