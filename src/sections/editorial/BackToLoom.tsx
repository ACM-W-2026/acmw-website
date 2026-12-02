import Link from "next/link";
import { focusRing, monoFont } from "./styles";

// TEMPORARY: the handbook says Back to Loom is a shared control owned by the
// global shell (Aakash). Replace this with the shared component once it exists.
// The mosaic currently lives at "/home" in feature/website-transfer; update the
// link if the final mosaic route differs.
export function BackToLoom() {
  return (
    <Link
      href="/home"
      className={`${monoFont} inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#C96C8E]/40 px-4 text-xs font-semibold text-[#F5F8FA] transition-colors hover:bg-[#C96C8E]/15 ${focusRing}`}
    >
      <span aria-hidden="true">←</span> Back to Loom
    </Link>
  );
}
