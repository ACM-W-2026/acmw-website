"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { focusRing } from "./primitives";

export function CopyLinkButton({ path }: { path: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const label = { idle: "Copy link", copied: "Copied", failed: "Copy failed, use the address bar" }[state];

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-11 items-center gap-2 rounded-sm text-[0.95rem] text-(--ev-muted) transition-colors hover:text-(--ev-text) ${focusRing}`}
    >
      <Icon name={state === "copied" ? "check" : "link"} className={state === "copied" ? "text-(--ev-teal-soft)" : "text-(--ev-blue)"} />
      <span aria-live="polite" className="ev-underline">{label}</span>
    </button>
  );
}
