'use client';

import { useActionState, useId } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { uploadReceipt, type UploadReceiptResult } from '@/lib/orders/receipt-action';
import { MAX_RECEIPT_BYTES, RECEIPT_TYPES, validateReceipt } from '@/lib/storage/receipt-rules';
import { track } from '@/lib/analytics/events';

/** Big phone photos are re-encoded as JPEG (max 2000 px) so they fit under the upload limit. */
async function shrinkImage(file: File): Promise<File> {
  if (file.size <= MAX_RECEIPT_BYTES || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

export function ReceiptUpload({ token }: { token: string }) {
  const t = useTranslations('status');
  const router = useRouter();
  const id = useId();
  const [state, action, pending] = useActionState<UploadReceiptResult | null, FormData>(async (prev, formData) => {
    const original = formData.get('receipt');
    if (!(original instanceof File) || original.size === 0) return { ok: false, error: 'EMPTY' };
    // Check and shrink in the browser so oversized files never hit the server's body limit.
    const file = await shrinkImage(original);
    const check = validateReceipt(file);
    if (!check.ok) return { ok: false, error: check.reason };
    formData.set('receipt', file);
    let res: UploadReceiptResult;
    try {
      res = await uploadReceipt(token, prev, formData);
    } catch {
      return { ok: false, error: 'GENERIC' };
    }
    if (res.ok) {
      track('receipt_uploaded');
      router.refresh();
    }
    return res;
  }, null);

  if (state?.ok) {
    return (
      <p role="status" className="rounded border border-agave/60 bg-agave/20 p-4">
        {t('receiptDone')}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor={id} className="flex flex-col gap-1 text-sm text-crema/80">
        {t('receiptLabel')}
        <input
          id={id}
          name="receipt"
          type="file"
          accept={RECEIPT_TYPES.join(',')}
          className="rounded border border-oro/40 bg-black/30 p-3 text-sm file:mr-3 file:rounded file:border-0 file:bg-oro file:px-3 file:py-2 file:font-semibold file:text-noche"
        />
        <span className="text-xs text-crema/50">{t('receiptHint')}</span>
      </label>
      {state && !state.ok ? (
        <p role="alert" className="text-sm text-[#ff9b85]">
          {t(`err_${state.error}` as 'err_TYPE')}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-oro px-6 py-3 font-semibold text-noche hover:bg-crema disabled:opacity-60"
      >
        {pending ? t('receiptSending') : t('receiptSubmit')}
      </button>
    </form>
  );
}
