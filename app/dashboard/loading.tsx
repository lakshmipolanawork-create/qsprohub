export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading records…</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-9 w-56 rounded-3xl bg-line" />
        <div className="mt-6 h-36 rounded-3xl bg-line/60" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="h-48 rounded-3xl bg-line/60" />
          <div className="h-48 rounded-3xl bg-line/60" />
        </div>
      </div>
    </div>
  );
}
