import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Brand } from "@/components/brand";
import { getActiveProfile } from "@/lib/auth";
import { business } from "@/lib/business";
import { signIn } from "./actions";

export const metadata: Metadata = { title: "Admin login" };

export default async function LoginPage() {
  if (await getActiveProfile()) redirect("/dashboard");
  return (
    <main className="relative isolate min-h-[calc(100dvh-2rem)] overflow-hidden bg-[linear-gradient(115deg,#f4f8fb_0%,#e3f3fc_55%,#cfeaf9_100%)]">
      <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-6xl flex-col px-4 py-6">
        <Brand />
        <div className="my-auto w-full max-w-md py-8 max-lg:mx-auto lg:max-w-[25rem]">
          <h1 className="heading">Admin login</h1>
          <p className="mb-6 mt-2 text-lg">Manage courses, students, fees and enquiries.</p>
          <div className="panel sm:p-7">
            <ActionForm
              idPrefix="login"
              action={signIn}
              submitLabel="Sign in"
              fields={[
                { name: "email", label: "Email", type: "email", required: true, maxLength: 254, autoComplete: "username" },
                {
                  name: "password",
                  label: "Password",
                  type: "password",
                  required: true,
                  maxLength: 200,
                  autoComplete: "current-password",
                },
              ]}
            />
          </div>
          <Link
            href="/"
            className="mt-4 inline-flex min-h-11 items-center font-semibold underline decoration-cyan decoration-2 underline-offset-8 hover:decoration-navy"
          >
            Back to website
          </Link>
        </div>
      </div>
      <div className="absolute inset-y-0 left-[max(46%,calc(50%-4rem))] right-0 -z-10 hidden lg:block">
        <div className="absolute inset-0 -translate-x-5 bg-white/80 [clip-path:ellipse(100%_74%_at_100%_50%)]" />
        <div className="absolute inset-0 [clip-path:ellipse(100%_74%_at_100%_50%)]">
          <Image
            src={business.banner}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1024px) 90vw, 1px"
            className="object-cover object-[92%_50%]"
          />
        </div>
      </div>
    </main>
  );
}
