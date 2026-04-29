import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setScrollProgress } from '../store.js';

gsap.registerPlugin(ScrollTrigger);

// Drives a normalized 0..1 scroll value across the whole page using GSAP
// ScrollTrigger and pushes it into the shared store. The 3D scene reads this
// each frame to animate the camera and rotation.
export function useScrollProgress() {
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      trigger.kill();
    };
  }, []);
}
