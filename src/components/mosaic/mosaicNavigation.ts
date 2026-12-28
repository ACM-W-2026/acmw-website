"use client";

let pendingSection: string | undefined;
let sectionAfterArrival: string | undefined;

export function leaveMosaic(href: string, navigate: () => void, openMosaic: () => void) {
  // The embedded Mosaic is still on the timeline entry. Commit /home before
  // opening the destination so the browser has a real Mosaic entry to restore.
  if (window.location.pathname !== "/home") {
    sectionAfterArrival = href;
    openMosaic();
    return;
  }

  window.history.replaceState({ ...window.history.state, mosaicScrollY: window.scrollY }, "");
  pendingSection = href;
  navigate();
}

export function takeSectionAfterArrival() {
  const section = sectionAfterArrival;
  sectionAfterArrival = undefined;
  pendingSection = section;
  return section;
}

export function recordMosaicSectionEntry() {
  const section = pendingSection;
  pendingSection = undefined;
  // Mark only this destination entry. Internal routes keep their own history.
  if (section === window.location.pathname) {
    window.history.replaceState({ ...window.history.state, mosaicSection: section }, "");
  }
}

export function canReturnToMosaic() {
  return window.history.state?.mosaicSection === window.location.pathname;
}
