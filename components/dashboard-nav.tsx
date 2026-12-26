"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const links: { href: string; label: string; short?: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Overview", icon: "overview" },
  { href: "/dashboard/courses", label: "Courses", icon: "course" },
  { href: "/dashboard/students", label: "Students", icon: "students" },
  { href: "/dashboard/enrollments", label: "Enrolments and fees", short: "Fees", icon: "fees" },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: "enquiries" },
];

/** Side menu on large screens. */
export function SideNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard">
      <ul className="grid gap-1">
        {links.map((link) => {
          const current = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-full px-4 font-semibold transition-colors ${
                  current ? "bg-navy text-white" : "hover:bg-glacier-pale"
                }`}
              >
                <Icon name={link.icon} className="size-6 shrink-0" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Bottom bar on phones and tablets. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Dashboard"
      className="tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {links.map((link) => {
          const current = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-label={link.short ? link.label : undefined}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  current ? "text-navy" : "text-navy-soft"
                }`}
              >
                <span className={`rounded-full px-4 py-1 transition-colors ${current ? "bg-navy text-white" : ""}`}>
                  <Icon name={link.icon} className="size-6" />
                </span>
                {link.short ?? link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
