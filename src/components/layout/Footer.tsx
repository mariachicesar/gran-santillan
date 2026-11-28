import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/brand/Logo';
import { Wordmark } from '@/components/brand/Wordmark';
import { whatsappUrl } from '@/lib/whatsapp';

export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=100063948375531';

export async function Footer() {
  const t = await getTranslations('footer');
  const tc = await getTranslations('common');
  return (
    <footer className="mt-auto border-t border-oro/25 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <Wordmark className="text-sm" />
          </div>
          <p className="text-crema/70">{tc('origin')}</p>
          <p className="text-crema/70">{t('shipping')}</p>
        </div>
        <address className="flex flex-col gap-2 not-italic text-crema/80">
          <span>{t('address')}</span>
          <a href={whatsappUrl('Hola')} className="hover:text-oro">
            {t('phone')}
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="hover:text-oro">
            Facebook
          </a>
        </address>
        <div className="flex flex-col gap-2 text-crema/80">
          <Link href="/privacidad" className="hover:text-oro">
            {t('privacy')}
          </Link>
          <Link href="/terminos" className="hover:text-oro">
            {t('terms')}
          </Link>
        </div>
      </div>
      <div className="border-t border-oro/15 px-4 py-4 text-center text-xs text-crema/60">
        <p className="font-semibold text-crema/80">{tc('legend')}</p>
        <p className="mt-1">
          © El Gran Santillán. {t('rights')}
        </p>
      </div>
    </footer>
  );
}
