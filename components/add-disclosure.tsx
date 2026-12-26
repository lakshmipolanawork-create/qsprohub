import { Icon } from "@/components/icons";

/** Main button of a dashboard page. Opens the form for a new record. */
export function AddDisclosure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group mb-6">
      <summary className="btn gap-2">
        <Icon name="plus" className="size-5 transition-transform group-open:rotate-45" />
        {label}
      </summary>
      <div className="panel mt-3 max-w-3xl">{children}</div>
    </details>
  );
}
