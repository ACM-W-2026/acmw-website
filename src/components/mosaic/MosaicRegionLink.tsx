"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { leaveMosaic } from "./mosaicNavigation";

export function MosaicRegionLink({ href, label, testId, children }: {
  href: string;
  label: string;
  testId: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Link href={href} prefetch={false} aria-label={label} data-testid={testId} className="living-mosaic-region"
      onNavigate={(event) => {
        event.preventDefault();
        leaveMosaic(href, () => router.push(href), () => router.push("/home"));
      }}>
      {children}
    </Link>
  );
}
