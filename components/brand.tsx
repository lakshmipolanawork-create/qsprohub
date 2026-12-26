import Image from "next/image";
import Link from "next/link";
import { business } from "@/lib/business";

/** Logo and name. */
export function Brand() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5" aria-label={`${business.name} home`}>
      {business.logo && (
        <Image src={business.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full" />
      )}
      <span className="text-lg font-extrabold tracking-tight">
        QS <span className="text-cyan-dark">PRO</span> HUB
      </span>
    </Link>
  );
}
