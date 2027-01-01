/** The olive block at the top of every page. */
export function PageIntro({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="bg-primary text-white">
      <div className="container py-16 md:py-24">
        <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
