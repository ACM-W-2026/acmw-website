"use client";

import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { takeSectionAfterArrival } from "./mosaicNavigation";

let arrivingFromFormation = false;

export function prepareMosaicArrival() {
  arrivingFromFormation = true;
}

export function MosaicArrival() {
  const router = useRouter();

  useLayoutEffect(() => {
    const section = takeSectionAfterArrival();
    const scrollY = window.history.state?.mosaicScrollY;
    const fromFormation = arrivingFromFormation;
    arrivingFromFormation = false;
    if (!window.location.hash && (section || fromFormation || typeof scrollY === "number")) {
      window.scrollTo({ top: section || fromFormation ? 0 : scrollY, behavior: "instant" });
    }
    if (section) router.push(section);
  }, [router]);

  return null;
}
