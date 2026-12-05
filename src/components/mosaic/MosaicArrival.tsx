"use client";

import { useLayoutEffect } from "react";

let arrivingFromFormation = false;

export function prepareMosaicArrival() {
  arrivingFromFormation = true;
}

export function MosaicArrival() {
  useLayoutEffect(() => {
    if (!arrivingFromFormation) return;
    arrivingFromFormation = false;
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return null;
}
