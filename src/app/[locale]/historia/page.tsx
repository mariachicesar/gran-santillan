import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PhotoSlot } from '@/components/PhotoSlot';
import { pageMetadata } from '@/lib/page-meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/historia'>) {
  return pageMetadata((await params).locale, 'story', '/historia');
}

export default async function StoryPage({ params }: PageProps<'/[locale]/historia'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('story');
  const tc = await getTranslations('common');

  const sections = [
    { title: t('townTitle'), body: t('townBody'), photo: t('photoField') },
    { title: t('fieldTitle'), body: t('fieldBody'), photo: t('photoBrothers') },
    { title: t('mariachiTitle'), body: t('mariachiBody'), photo: t('photoMariachi') },
  ];

  return (
    <main className="flex-1 bg-crema text-noche">
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8f6a24]">{tc('origin')}</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">{t('title')}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-noche/75">{t('lead')}</p>
      </section>
      <div className="mx-auto flex max-w-5xl flex-col gap-16 px-4 pb-20">
        {sections.map((s, i) => (
          <section key={s.title} className="grid items-center gap-8 md:grid-cols-2">
            <PhotoSlot label={s.photo} className={`aspect-[4/3] text-[#8f6a24] ${i % 2 ? 'md:order-2' : ''}`} />
            <div>
              <h2 className="font-display text-4xl">{s.title}</h2>
              <p className="mt-4 leading-relaxed text-noche/80">{s.body}</p>
            </div>
          </section>
        ))}
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/pedido" className="rounded bg-noche px-6 py-3 font-semibold text-crema hover:bg-azul-gs">
            {tc('orderCta')}
          </Link>
          <Link href="/distribuidores" className="rounded border border-noche px-6 py-3 font-semibold hover:bg-noche/5">
            {tc('distributeCta')}
          </Link>
        </div>
      </div>
    </main>
  );
}
