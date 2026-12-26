const EVENT = "eleveiim-home-poster-gate";

let blocking = false;

/** True while the homepage poster popup is covering the page. */
export function isHomePosterBlocking(): boolean {
  return blocking;
}

export function setHomePosterBlocking(next: boolean) {
  if (blocking === next) return;
  blocking = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENT));
  }
}

export function subscribeHomePosterGate(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}
