/** Rs 1 crore, the limit enforced by the database. */
export const MAX_PAISE = 1_000_000_000;

/** Converts "4000" or "4000.50" to whole paise without floating point maths. */
export function parseRupees(input: string): number | null {
  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return paise <= MAX_PAISE ? paise : null;
}

/** Paise to a plain value for a form field, e.g. 400050 -> "4000.50". */
export function paiseToInput(paise: number | null): string {
  if (paise === null) return "";
  const rest = paise % 100;
  const rupees = (paise - rest) / 100;
  return rest ? `${rupees}.${String(rest).padStart(2, "0")}` : String(rupees);
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPaise(paise: number): string {
  return inr.format(paise / 100);
}
