/** Title at the top of each dashboard page. */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h1>
      {children && <p className="mt-2 max-w-prose text-navy-soft">{children}</p>}
    </div>
  );
}
