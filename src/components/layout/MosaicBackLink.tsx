"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { canReturnToMosaic, recordMosaicSectionEntry } from "@/components/mosaic/mosaicNavigation";
import { ArrowLeft } from "lucide-react";

export function MosaicBackLink({
  href = "/home",
  label = "Back to Living Mosaic",
}: { href?: string; label?: string } = {}) {
  const router = useRouter();

  useLayoutEffect(() => {
    if (href === "/home") recordMosaicSectionEntry();
  }, [href]);

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (href !== "/home" || !canReturnToMosaic()) return;
        event.preventDefault();
        router.back();
      }}
      className="mosaic-back-link inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm px-1 text-[0.95rem] font-normal leading-normal tracking-normal text-[#F5F8FA] hover:text-[#83D5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#83D5FA]"
    >
      <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </Link>
  );
}
