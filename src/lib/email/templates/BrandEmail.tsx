import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components';

export type EmailRow = { label: string; value: string };

export type BrandEmailProps = {
  lang: 'es' | 'en';
  preview: string;
  title: string;
  paragraphs: string[];
  rows?: EmailRow[];
  items?: EmailRow[];
  cta?: { label: string; href: string };
  secondary?: { label: string; href: string };
  footer: string;
};

const c = { noche: '#14100c', oro: '#c9a24a', crema: '#f3e6c8', azul: '#1f2a5c' };

export function BrandEmail(p: BrandEmailProps) {
  return (
    <Html lang={p.lang}>
      <Head />
      <Preview>{p.preview}</Preview>
      <Body style={{ backgroundColor: c.noche, fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ backgroundColor: '#1c1712', border: `1px solid ${c.oro}55`, borderRadius: 8, maxWidth: 560, padding: 32 }}>
          <Text style={{ color: c.oro, fontSize: 13, letterSpacing: 4, textTransform: 'uppercase', margin: 0 }}>
            El Gran Santillán
          </Text>
          <Heading style={{ color: c.crema, fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 500, margin: '16px 0' }}>
            {p.title}
          </Heading>
          {p.paragraphs.map((t) => (
            <Text key={t} style={{ color: c.crema, fontSize: 15, lineHeight: '24px' }}>
              {t}
            </Text>
          ))}
          {p.items?.length ? (
            <Section style={{ borderTop: `1px solid ${c.oro}44`, marginTop: 8, paddingTop: 8 }}>
              {p.items.map((r) => (
                <Text key={r.label} style={{ color: c.crema, fontSize: 14, margin: '6px 0' }}>
                  {r.label} — <strong>{r.value}</strong>
                </Text>
              ))}
            </Section>
          ) : null}
          {p.rows?.length ? (
            <Section style={{ backgroundColor: '#0f0c09', borderRadius: 6, marginTop: 16, padding: 16 }}>
              {p.rows.map((r) => (
                <Text key={r.label} style={{ color: c.crema, fontSize: 14, margin: '6px 0' }}>
                  <span style={{ color: c.oro }}>{r.label}:</span> <strong>{r.value}</strong>
                </Text>
              ))}
            </Section>
          ) : null}
          {p.cta ? (
            <Section style={{ marginTop: 24 }}>
              <Button
                href={p.cta.href}
                style={{ backgroundColor: c.oro, borderRadius: 6, color: c.noche, fontWeight: 700, padding: '12px 20px' }}
              >
                {p.cta.label}
              </Button>
            </Section>
          ) : null}
          {p.secondary ? (
            <Text style={{ fontSize: 14, marginTop: 16 }}>
              <a href={p.secondary.href} style={{ color: c.oro }}>
                {p.secondary.label}
              </a>
            </Text>
          ) : null}
          <Hr style={{ borderColor: `${c.oro}33`, marginTop: 28 }} />
          <Text style={{ color: `${c.crema}99`, fontSize: 12 }}>{p.footer}</Text>
          <Text style={{ color: `${c.crema}99`, fontSize: 11 }}>
            El abuso en el consumo de este producto es nocivo para la salud.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
