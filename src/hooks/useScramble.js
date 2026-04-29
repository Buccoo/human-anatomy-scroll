import { useEffect, useRef } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>/?';

// Scramble the textContent of the element while preserving the original HTML
// (including <em> / <b>). Resolves to the original on completion.
export function useScramble(active, htmlTarget, delay = 0) {
  const ref = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (!active) {
      // reset to final HTML when leaving
      if (timer.current) clearInterval(timer.current);
      el.innerHTML = htmlTarget;
      return undefined;
    }

    // get the plain-text length from a temp node so we keep spaces/punct
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlTarget;
    const targetText = tmp.textContent;

    let iter = 0;
    const total = 14;
    const startId = setTimeout(() => {
      timer.current = setInterval(() => {
        iter++;
        let out = '';
        for (let i = 0; i < targetText.length; i++) {
          const ch = targetText[i];
          if (ch === ' ' || ch === '\n') {
            out += ch;
            continue;
          }
          const reveal = i / targetText.length < iter / total;
          out += reveal ? ch : CHARS[Math.floor(Math.random() * CHARS.length)];
        }
        el.textContent = out;
        if (iter >= total) {
          clearInterval(timer.current);
          el.innerHTML = htmlTarget;
        }
      }, 28);
    }, delay);

    return () => {
      clearTimeout(startId);
      if (timer.current) clearInterval(timer.current);
    };
  }, [active, htmlTarget, delay]);

  return ref;
}
