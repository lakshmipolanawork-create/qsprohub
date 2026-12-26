// Limits match the CHECK constraints in supabase/schema.sql.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9]{10,15}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const PAYMENT_METHODS = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank transfer",
  other: "Other",
} as const;

export const ENQUIRY_STATUSES = {
  new: "New",
  contacted: "Contacted",
  follow_up: "Follow up",
  converted: "Converted",
  closed: "Closed",
} as const;

export const PAYMENT_STATUSES = {
  unpaid: "Unpaid",
  partially_paid: "Partially paid",
  fully_paid: "Fully paid",
} as const;

export const INTERESTS = { course: "Course", service: "Service", general: "General" } as const;

export function isKeyOf<T extends object>(options: T, value: string): value is keyof T & string {
  return Object.hasOwn(options, value);
}

export const isUuid = (value: string) => UUID.test(value);
export const isSlug = (value: string) => value.length <= 100 && SLUG.test(value);

/** Each check returns a plain-English problem, or null when the value is fine. */
export function checkText(label: string, value: string, max: number): string | null {
  if (!value) return `${label} is required.`;
  if (value.length > max) return `${label} must be ${max} characters or fewer.`;
  return null;
}

export function checkEmail(value: string, demo: boolean): string | null {
  if (!value) return "Email is required.";
  if (value.length > 254 || !EMAIL.test(value)) return "Enter a valid email address.";
  if (demo && !value.toLowerCase().endsWith(".invalid")) {
    return "This is a demo. Use a made-up email ending in .invalid, such as name@example.invalid.";
  }
  return null;
}

export function checkPhone(value: string, demo: boolean): string | null {
  if (!value) return "Phone is required.";
  if (demo) {
    return /^00000000\d{2}$/.test(value)
      ? null
      : "This is a demo. Use a made-up phone: 00000000 followed by any two digits.";
  }
  return PHONE.test(value) ? null : "Enter 10 to 15 digits, with an optional + at the start.";
}

export type EnquiryInput = {
  full_name: string;
  email: string;
  phone: string;
  interest: "course" | "service" | "general";
  course_id: string | null;
  service_id: string | null;
  message: string;
};

/** Validates the untrusted JSON body of the public enquiry form. */
export function parseEnquiry(
  body: unknown,
  demo: boolean,
): { data: EnquiryInput } | { errors: Record<string, string> } {
  const raw = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string).trim() : "");

  const full_name = text("full_name");
  const email = text("email").toLowerCase();
  const phone = text("phone");
  const message = text("message");
  const interest = text("interest");
  const itemId = text("item_id");

  const errors: Record<string, string> = {};
  const add = (key: string, problem: string | null) => {
    if (problem) errors[key] = problem;
  };
  add("full_name", checkText("Name", full_name, 120));
  add("email", checkEmail(email, demo));
  add("phone", checkPhone(phone, demo));
  add("message", checkText("Message", message, 2000));
  if (!isKeyOf(INTERESTS, interest)) {
    add("interest", "Choose what you are interested in.");
  } else if (interest !== "general" && !isUuid(itemId)) {
    add("interest", "Choose a course or service from the list.");
  }
  if (Object.keys(errors).length > 0) return { errors };

  return {
    data: {
      full_name,
      email,
      phone,
      message,
      interest: interest as EnquiryInput["interest"],
      course_id: interest === "course" ? itemId : null,
      service_id: interest === "service" ? itemId : null,
    },
  };
}
