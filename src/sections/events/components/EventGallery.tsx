"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EventImage } from "../types";
import { focusRing } from "./primitives";

export function EventGallery({ images, eventTitle }: { images: EventImage[]; eventTitle: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  if (images.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-(--ev-rule-strong) px-5 py-6 text-[0.95rem] leading-relaxed text-(--ev-muted)">
        No photos yet. Photos from {eventTitle} go up once everyone in them has agreed to it.
      </p>
    );
  }

  const current = index === null ? null : images[index];

  return (
    <>
      {/* Masonry columns keep every photo's natural shape: nobody's head gets cropped. */}
      <ul className={`gap-5 ${images.length > 1 ? "columns-1 sm:columns-2" : "max-w-4xl"}`}>
        {images.map((img, i) => (
          <li key={img.src} className="mb-5 break-inside-avoid">
            <button
              type="button"
              onClick={() => open(i)}
              className={`group block w-full overflow-hidden rounded-xl bg-(--ev-surface) text-left ${focusRing}`}
            >
              <span className="block overflow-hidden">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes={images.length > 1 ? "(min-width: 640px) 45vw, 100vw" : "(min-width: 896px) 56rem, 100vw"}
                  className="h-auto w-full saturate-[0.9] transition duration-700 group-hover:scale-[1.02] group-hover:saturate-100"
                />
              </span>
              {img.caption && (
                <span className="flex items-center justify-between gap-4 px-4 py-3 text-[0.95rem] text-(--ev-muted)">
                  {img.caption}
                  <span aria-hidden className="text-(--ev-faint) transition-colors group-hover:text-(--ev-text)">View</span>
                </span>
              )}
              <span className="sr-only">Open photo {i + 1} of {images.length}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${eventTitle} photographs`}
        className="m-auto max-h-[92vh] w-[min(72rem,94vw)] bg-transparent p-0 text-(--ev-text)"
      >
        {current && index !== null && (
          <figure className="flex flex-col gap-4">
            <Image
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="94vw"
              className="max-h-[76vh] w-full object-contain"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-4 text-sm text-(--ev-muted)">
              <span>
                <span className="font-mono text-(--ev-faint) tabular-nums">
                  {index + 1} / {images.length}
                </span>
                {current.caption && <span className="ml-4">{current.caption}</span>}
              </span>
              <span className="flex gap-2">
                <LightboxButton onClick={() => step(-1)} label="Previous image">←</LightboxButton>
                <LightboxButton onClick={() => step(1)} label="Next image">→</LightboxButton>
                <LightboxButton onClick={close} label="Close">✕</LightboxButton>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}

function LightboxButton({ onClick, label, children }: { onClick: () => void; label: string; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid size-11 place-items-center rounded-full border border-(--ev-rule-strong) text-(--ev-text) transition-colors hover:border-(--ev-pink) ${focusRing}`}
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
