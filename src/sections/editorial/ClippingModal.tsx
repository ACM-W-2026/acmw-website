"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Article } from "./types";
import { ClippingDesk, type ClippingDeskHandle } from "./ClippingDesk";
import { focusRing, monoFont } from "./styles";

/*
 * A story opened over the Gazette page: the clipping grows out of the card
 * that was clicked into the middle of the screen, with the site dimmed and
 * softly blurred behind it. Closing (the button, Esc, or a click beside the
 * clipping) shrinks it back into its card.
 */
export function ClippingModal({
  article,
  number,
  card,
  onClosed,
}: {
  article: Article;
  number: number;
  /** The card the story was opened from. */
  card: HTMLElement;
  onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const desk = useRef<ClippingDeskHandle>(null);
  const closing = useRef(false);
  const [from] = useState(() => card.getBoundingClientRect());
  // The clipping is added once the dialog is open, so it can measure the screen.
  const [shown, setShown] = useState(false);
  const motion = () =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useLayoutEffect(() => {
    const show = () => setShown(true);
    dialog.current?.showModal();
    show();
    if (motion())
      shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 400,
        easing: "ease-out",
      });
    // Keep the page behind still while the clipping is open.
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, []);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    shade.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: motion() ? 420 : 0,
      easing: "ease-in",
      fill: "forwards",
    });
    await desk.current?.shrinkTo(card.getBoundingClientRect());
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={article.title}
      onCancel={(event) => {
        // Esc: animate out instead of vanishing
        event.preventDefault();
        void close();
      }}
      onClose={onClosed}
      className="m-0 h-[100svh] max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-[#F5F8FA] backdrop:bg-transparent"
    >
      {/* The site, dimmed and softly blurred */}
      <div
        ref={shade}
        aria-hidden="true"
        onClick={() => void close()}
        className="absolute inset-0 bg-[#05080d]/70 backdrop-blur-[3px]"
      />

      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1500px] flex-col gap-3 px-6 py-5 *:pointer-events-auto">
        {shown && (
          <ClippingDesk
            ref={desk}
            article={article}
            number={number}
            overlay
            from={from}
            onOutsideClick={() => void close()}
            leading={
              <button
                type="button"
                onClick={() => void close()}
                className={`${monoFont} group inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-[#0D131C]/70 px-4 text-[11px] uppercase tracking-[0.14em] text-white/85 backdrop-blur transition-colors hover:border-[#ED247A] hover:text-white ${focusRing}`}
              >
                <X
                  className="size-3.5 transition-transform group-hover:rotate-90"
                  aria-hidden="true"
                />
                Close
              </button>
            }
          />
        )}
      </div>
    </dialog>
  );
}
