import type { Metadata } from "next";
import { signOut } from "@/app/login/actions";
import { Brand } from "@/components/brand";
import { SideNav, TabBar } from "@/components/dashboard-nav";
import { Icon } from "@/components/icons";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | QS PRO HUB" },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const role = profile.role === "owner" ? "Owner" : "Staff";
  return (
    <div className="min-h-[calc(100dvh-2rem)] bg-surface lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-navy font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-6 focus:py-3"
      >
        Skip to content
      </a>

      <aside className="hidden border-r border-line bg-white lg:block">
        {/* 2rem leaves room for the demo notice above the page. */}
        <div className="sticky top-0 flex h-[calc(100dvh-2rem)] flex-col gap-8 overflow-y-auto p-4">
          <div className="px-2 pt-1">
            <Brand />
          </div>
          <SideNav />
          <div className="mt-auto border-t border-line pt-4">
            <p className="px-4 text-sm text-navy-soft">
              <span className="block text-base font-semibold text-navy">{profile.display_name}</span>
              {role}
            </p>
            <form action={signOut} className="mt-2">
              <button
                type="submit"
                className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-full px-4 font-semibold transition-colors hover:bg-glacier-pale"
              >
                <Icon name="signout" className="size-6 shrink-0" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-b border-line bg-white lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <Brand />
            <form action={signOut}>
              <button type="submit" className="btn-quiet px-3 sm:px-5">
                Sign out
              </button>
            </form>
          </div>
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 pb-28 pt-6 outline-none sm:px-6 lg:px-10 lg:py-10"
        >
          <p className="mb-1 text-sm font-semibold text-navy-soft lg:hidden">
            {profile.display_name}, {role}
          </p>
          {children}
        </main>
      </div>

      <TabBar />
    </div>
  );
}
