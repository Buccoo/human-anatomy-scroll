// Lightweight pub/sub store for scroll progress + active stop.
// Avoids re-rendering the React tree on every scroll/RAF frame.

let scrollProgress = 0;
let activeStop = -1;
let activeIntensity = 0;

const subs = new Set();

function notify() {
  subs.forEach((fn) => fn({ scrollProgress, activeStop, activeIntensity }));
}

export function setScrollProgress(v) {
  scrollProgress = v;
  notify();
}

export function setActiveStop(idx, intensity) {
  activeStop = idx;
  activeIntensity = intensity;
  notify();
}

export function getState() {
  return { scrollProgress, activeStop, activeIntensity };
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}
