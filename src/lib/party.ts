/** Rule of thumb: about one 60 ml pour per guest per hour. Tune with the owners. */
export const ML_PER_GUEST_PER_HOUR = 60;

export function suggestForParty({ guests, hours }: { guests: number; hours: number }): {
  liters: number;
  garrafas5L: number;
} {
  if (!(guests > 0) || !(hours > 0)) return { liters: 0, garrafas5L: 0 };
  const liters = Math.round(guests * hours * ML_PER_GUEST_PER_HOUR) / 1000;
  return { liters, garrafas5L: Math.ceil(liters / 5) };
}
