import type { LegalSection } from '@/content/legal';

export function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  return (
    <main className="flex-1 bg-crema text-noche">
      <article className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-5xl">{title}</h1>
        {sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="font-display text-2xl">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-noche/80">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
