import { monoFont } from "./styles";

/** Marks draft content (written for the preview, not yet approved by the chapter). */
export function SampleBadge() {
  return (
    <span
      className={`${monoFont} rounded-full border border-[#278F9B]/30 bg-[#278F9B]/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#278F9B]`}
    >
      Draft
    </span>
  );
}
