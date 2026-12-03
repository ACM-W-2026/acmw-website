import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventDetail, EventDetailFallback, getAllSlugs, getEventBySlug } from "@/sections/events";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const event = getEventBySlug((await params).slug);
  if (!event) return { title: "Event not found · SSN ACM-W" };
  return {
    title: `${event.title} · Events · SSN ACM-W`,
    description: event.summary,
  };
}

// URL data is read inside <Suspense> so client navigations stay instant.
export default function EventPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EventDetailFallback />}>
      <EventContent params={params} />
    </Suspense>
  );
}

async function EventContent({ params }: { params: Params }) {
  const event = getEventBySlug((await params).slug);
  if (!event) notFound();
  return <EventDetail event={event} />;
}
