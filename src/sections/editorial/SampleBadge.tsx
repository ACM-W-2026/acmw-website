import { monoFont } from "./styles";

/** Marks placeholder content so it is never mistaken for a real chapter record. */
export function SampleBadge() {
  return (
    <span
      className={`${monoFont} rounded-full border border-[#278F9B]/30 bg-[#278F9B]/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#278F9B]`}
    >
      Sample
    </span>
  );
}
