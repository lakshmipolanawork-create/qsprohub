"use client";

/** Goes to the enquiry form with this course or service already chosen. */
export function EnquireLink({
  choice,
  href = "#contact",
  className,
  children,
  label,
}: {
  choice: string;
  href?: string;
  className: string;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      aria-label={label}
      onClick={() => {
        const select = document.getElementById("enquiry-choice");
        if (select instanceof HTMLSelectElement) select.value = choice;
      }}
    >
      {children}
    </a>
  );
}
