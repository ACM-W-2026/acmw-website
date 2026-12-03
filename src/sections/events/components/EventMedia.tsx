import { KIND_LABEL } from "../lib";
import type { EventRecord } from "../types";
import { PixelImage } from "./PixelImage";

const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * Fills its (positioned) parent. A real photo gets the pixel lens; an event
 * without cleared photos gets a typographic tile on a drifting pixel grid,
 * the same visual language without inventing imagery.
 */
export function EventMedia({ event, sizes, priority = false }: { event: EventRecord; sizes: string; priority?: boolean }) {
  const c = event.cover;
  if (c) {
    return (
      <PixelImage
        src={c.src}
        alt={c.alt}
        width={c.width}
        height={c.height}
        sizes={sizes}
        focus={c.focus}
        priority={priority}
        className="absolute inset-0"
      />
    );
  }

  return (
    <div aria-hidden className="ev-dotgrid absolute inset-0 flex flex-col justify-between p-6">
      <span className="ev-mono text-[0.7rem] tracking-[0.14em] text-(--ev-muted) uppercase">{KIND_LABEL[event.kind]}</span>
      <span className="ev-display leading-[0.85]">
        <span className="block text-[clamp(2.5rem,4.5vw,3.75rem)] text-(--ev-text)/90">
          {event.date ? MONTH[event.date.month - 1] : "Ongoing"}
        </span>
        {event.date && <span className="mt-1 block text-[clamp(1.25rem,2vw,1.75rem)] text-(--ev-pink-soft)">{event.date.year}</span>}
      </span>
    </div>
  );
}
