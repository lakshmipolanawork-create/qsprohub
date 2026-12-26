const paths = {
  course: "M8 10h32v22H8zM3 38h42M21 16v10l8-5z",
  "boq-preparation":
    "M12 9h24v33H12zM19 6h10v6H19zM17 20l2 2 3-4M26 20h6M17 28l2 2 3-4M26 28h6M17 36l2 2 3-4M26 36h6",
  "claim-settlements":
    "M22 12c0-2.200 4.500-4 10-4s10 1.800 10 4-4.500 4-10 4-10-1.800-10-4zM22 12v20c0 2.200 4.500 4 10 4s10-1.800 10-4V12M22 18.700c0 2.200 4.500 4 10 4s10-1.800 10-4M22 25.300c0 2.200 4.500 4 10 4s10-1.800 10-4M6 27c0-2 3.600-3.500 8-3.500s8 1.500 8 3.500-3.600 3.500-8 3.500S6 29 6 27zM6 27v11c0 2 3.600 3.500 8 3.500 3.300 0 6.200-.9 7.400-2.200M6 32.500C6 34.500 9.600 36 14 36c3.300 0 6-.8 8-2",
  "contractual-letters":
    "M36 24V7H9v34h16M15 15h15M15 22h12M15 29h8M27 41l1.500-6.500L40 23l5 5-11.500 11.500z",
  training: "M24 10L3 19l21 9 21-9zM11 23v10c3 3 8 5 13 5s10-2 13-5V23M42 21v12",
  consultancy: "M8 42V18h14v24M22 42V7h18v35M4 42h40M13 24h4M13 31h4M28 14h6M28 21h6M28 28h6M28 35h6",
  award:
    "M24 5a13 13 0 1 0 0 26 13 13 0 1 0 0-26zM16 29l-4 14 12-6 12 6-4-14M24 11l2 4.500 5 .5-3.700 3.300 1.100 4.900L24 21.700l-4.400 2.500 1.100-4.900L17 16l5-.5z",
  person: "M24 7a8 8 0 1 0 0 16 8 8 0 1 0 0-16zM8 42c0-9 7-14 16-14s16 5 16 14",
  arrow: "M10 24h28M27 13l11 11-11 11",
  overview: "M7 7h14v14H7zM27 7h14v8H27zM27 21h14v20H27zM7 27h14v14H7z",
  students:
    "M18 8a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM4 41c0-8 6-13 14-13s14 5 14 13M31 9a7 7 0 0 1 0 12.500M37 29c4.500 2 7 6 7 12",
  fees: "M13 8h22M13 17h22M13 8h6c12 0 12 18 0 18h-6l15 15",
  enquiries: "M6 9h36v25H22l-10 8v-8H6zM14 18h20M14 25h12",
  plus: "M24 10v28M10 24h28",
  check: "M10 25l9 9 19-20",
  alert: "M24 6L4 41h40zM24 19v10M24 35v.5",
  clock: "M24 6a18 18 0 1 0 0 36 18 18 0 1 0 0-36zM24 14v11l7 4",
  signout: "M20 8H8v32h12M30 15l9 9-9 9M39 24H18",
} as const;

export type IconName = keyof typeof paths;

/** Services added later in the database fall back to the clipboard icon. */
export function serviceIcon(slug: string): IconName {
  return Object.hasOwn(paths, slug) ? (slug as IconName) : "boq-preparation";
}

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
