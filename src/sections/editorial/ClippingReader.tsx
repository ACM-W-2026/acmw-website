"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Article } from "./types";
import { ClippingDesk } from "./ClippingDesk";
import { ScrollToTop } from "./ScrollToTop";
import { focusRing, monoFont } from "./styles";

/*
 * The article page (/editorial/[slug]): used on phones, and when a story's
 * link is opened directly or in a new tab. On large screens, clicking a story
 * on the Gazette page opens the same clipping in an overlay instead
 * (ClippingModal).
 */
export function ClippingReader({ article, number }: { article: Article; number: number }) {
  return (
    <div className="flex flex-col gap-3 lg:-mt-6 lg:h-[calc(100svh-5.5rem-1px)] lg:min-h-[560px] lg:pb-4 lg:max-[1399px]:h-[calc(100svh-9.1rem)]">
      <ScrollToTop />
      <ClippingDesk
        article={article}
        number={number}
        leading={
          <Link
            href="/editorial"
            className={`${monoFont} group inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[11px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-[#ED247A] hover:text-white ${focusRing}`}
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            Back to the Gazette
          </Link>
        }
      />
    </div>
  );
}
