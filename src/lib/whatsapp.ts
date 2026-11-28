export const WHATSAPP_NUMBER = '523741023424';

export function whatsappUrl(text: string, to: string = WHATSAPP_NUMBER): string {
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/** Accepts any common way of writing a Mexican mobile number; returns `52` + 10 digits or null. */
export function normalizeMxPhone(input: string): string | null {
  let d = input.replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('521')) d = '52' + d.slice(3);
  if (d.length === 10) d = '52' + d;
  return d.length === 12 && d.startsWith('52') ? d : null;
}
