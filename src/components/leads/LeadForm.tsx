'use client';

import { startTransition, useActionState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { MX_STATES } from '@/lib/mx-states';
import { submitLead, type SubmitLeadResult } from '@/lib/leads/actions';
import { whatsappUrl } from '@/lib/whatsapp';
import { track } from '@/lib/analytics/events';

const field =
  'w-full rounded border border-oro/35 bg-black/30 px-3 py-3 text-base text-crema focus:border-oro focus:outline-none';
const labelCls = 'flex flex-col gap-1 text-sm text-crema/80';

export function LeadForm({ kind }: { kind: 'distribuidor' | 'mayoreo' }) {
  const t = useTranslations('lead');
  const locale = useLocale();
  const [state, action, pending] = useActionState<SubmitLeadResult | null, FormData>(async (prev, formData) => {
    try {
      return await submitLead(prev, formData);
    } catch {
      return { ok: false, errors: { form: 'generic' } };
    }
  }, null);
  const done = state?.ok ? state : null;

  useEffect(() => {
    if (done) track('lead_submitted', { kind });
  }, [done, kind]);

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-agave/60 bg-agave/15 p-6">
        <p className="text-lg">{t('thanks', { name: done.name })}</p>
        <a
          href={whatsappUrl(locale === 'es' ? 'Hola, acabo de enviar una solicitud en la página.' : 'Hi, I just sent a request on the website.')}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-oro underline"
        >
          {t('thanksWhatsapp')}
        </a>
      </div>
    );
  }

  const errors = state && !state.ok ? state.errors : {};
  const err = (k: string) =>
    errors[k] ? (
      <span role="alert" className="text-sm text-[#ff9b85]">
        {t(`err_${errors[k]}` as 'err_name')}
      </span>
    ) : null;

  return (
    <form
      // Submitted by hand (not via the action prop) so React never clears what was typed after an error.
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => action(formData));
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={locale} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          {t('name')}
          <input name="name" autoComplete="name" className={field} />
          {err('name')}
        </label>
        <label className={labelCls}>
          {t('businessName')}
          <input name="businessName" autoComplete="organization" className={field} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          {t('phone')}
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} />
          {err('phone')}
        </label>
        <label className={labelCls}>
          {t('email')}
          <input name="email" type="email" autoComplete="email" className={field} />
          {err('email')}
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          {t('city')}
          <input name="city" autoComplete="address-level2" className={field} />
          {err('city')}
        </label>
        <label className={labelCls}>
          {t('state')}
          <select name="state" defaultValue="" className={field}>
            <option value="" disabled>
              {t('statePlaceholder')}
            </option>
            {MX_STATES.map((s) => (
              <option key={s} value={s} className="bg-noche">
                {s}
              </option>
            ))}
          </select>
          {err('state')}
        </label>
      </div>
      {kind === 'distribuidor' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>
            {t('channels')}
            <input name="channels" className={field} />
          </label>
          <label className={labelCls}>
            {t('monthlyVolume')}
            <input name="monthlyVolume" className={field} />
          </label>
        </div>
      ) : null}
      <label className={labelCls}>
        {t('message')}
        <textarea name="message" rows={3} className={field} />
      </label>
      {err('form')}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema disabled:opacity-60"
      >
        {pending ? t('sending') : t('submit')}
      </button>
    </form>
  );
}
