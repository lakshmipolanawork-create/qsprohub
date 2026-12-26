/** Bar and percentage for how much of an agreed fee has been paid. */
export function FeeProgress({
  paidPaise,
  agreedPaise,
  label,
}: {
  paidPaise: number;
  agreedPaise: number;
  label: string;
}) {
  if (agreedPaise <= 0) return null;
  // Rounded down, so 100% only ever means fully paid.
  const percent = Math.min(100, Math.floor((paidPaise / agreedPaise) * 100));
  return (
    <div className="flex items-center gap-3">
      <svg
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
        className="h-2.5 w-0 flex-1 rounded-full bg-line"
        aria-hidden="true"
      >
        <rect width={percent} height="1" className="fill-cyan" />
      </svg>
      <p className="text-sm font-semibold tabular-nums">
        {percent}% {label}
      </p>
    </div>
  );
}
