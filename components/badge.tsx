import { Icon, type IconName } from "@/components/icons";
import { ENQUIRY_STATUSES, isKeyOf, PAYMENT_STATUSES } from "@/lib/validations";

const tones = {
  success: "bg-success-pale text-success",
  warning: "bg-cream text-warning",
  danger: "bg-danger-pale text-danger",
  info: "bg-glacier-pale text-navy",
  neutral: "bg-white text-navy-soft ring-1 ring-inset ring-line",
};

type Look = { tone: keyof typeof tones; icon: IconName };

/** Status is always shown as words and an icon, never by colour alone. */
export function Badge({ tone, icon, children }: Look & { children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${tones[tone]}`}
    >
      <Icon name={icon} className="size-4" />
      {children}
    </span>
  );
}

const paymentLooks: Record<keyof typeof PAYMENT_STATUSES, Look> = {
  unpaid: { tone: "danger", icon: "alert" },
  partially_paid: { tone: "warning", icon: "clock" },
  fully_paid: { tone: "success", icon: "check" },
};

export function PaymentBadge({ status }: { status: keyof typeof PAYMENT_STATUSES }) {
  return <Badge {...paymentLooks[status]}>{PAYMENT_STATUSES[status]}</Badge>;
}

const enquiryLooks: Record<keyof typeof ENQUIRY_STATUSES, Look> = {
  new: { tone: "info", icon: "enquiries" },
  contacted: { tone: "neutral", icon: "person" },
  follow_up: { tone: "warning", icon: "clock" },
  converted: { tone: "success", icon: "check" },
  closed: { tone: "neutral", icon: "check" },
};

export function EnquiryBadge({ status }: { status: string }) {
  if (!isKeyOf(ENQUIRY_STATUSES, status)) return null;
  return <Badge {...enquiryLooks[status]}>{ENQUIRY_STATUSES[status]}</Badge>;
}
