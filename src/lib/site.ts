export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export const BUSINESS = {
  name: 'El Gran Santillán',
  phone: '+52 33 1127 0372',
  street: 'Morelos 52',
  city: 'Tequila',
  region: 'Jalisco',
  postalCode: '46400',
  country: 'MX',
  geo: { latitude: 20.8822, longitude: -103.8366 },
  facebook: 'https://www.facebook.com/profile.php?id=100063948375531',
} as const;
