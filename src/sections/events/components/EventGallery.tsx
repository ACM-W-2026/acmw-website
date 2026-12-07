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
      <div className="ev-dotgrid grid aspect-[4/3] place-items-center rounded-2xl px-6 text-center">
        <p className="text-[0.92rem] leading-relaxed text-(--ev-muted)">
          <span className="ev-mono block text-[0.7rem] tracking-[0.14em] text-(--ev-pink-soft) uppercase">Coming soon</span>
          <span className="mt-2 block">Photos from {eventTitle} go up once everyone in them has agreed.</span>
        </p>
      </div>
    );
  }

  const current = index === null ? null : images[index];

  return (
    <>
      {/* Thumbnails are sized to the card. Crops follow `focus`, unless `fit`
          preserves a composite; the lightbox always shows the whole photo. */}
      <ul className={`grid gap-2 ${images.length > 1 ? "grid-cols-2" : ""}`}>
        {images.map((img, i) => (
          <li key={img.src} className={images.length > 2 && i === 0 ? "col-span-2" : undefined}>
            <button
              type="button"
              onClick={() => open(i)}
              className={`group block w-full overflow-hidden rounded-xl bg-(--ev-surface) text-left ${focusRing}`}
            >
              <span className="block aspect-[4/3] overflow-hidden">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes="(min-width: 768px) 20rem, 100vw"
                  style={{ objectPosition: img.focus ?? "50% 35%", objectFit: img.fit ?? "cover" }}
                  className="size-full saturate-[0.9] transition duration-700 group-hover:scale-[1.04] group-hover:saturate-100"
                />
              </span>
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
