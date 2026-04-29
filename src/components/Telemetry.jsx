import { useEffect, useRef } from 'react';
import { subscribe } from '../store.js';

export default function Telemetry() {
  const pctRef = useRef(null);
  const barRef = useRef(null);
  const camRef = useRef(null);
  const rotRef = useRef(null);
  const scanRef = useRef(null);

  useEffect(() => {
    return subscribe(({ scrollProgress }) => {
      const pct = Math.round(scrollProgress * 100);
      if (pctRef.current) pctRef.current.textContent = String(pct).padStart(3, '0') + '%';
      if (barRef.current) barRef.current.style.setProperty('--p', pct + '%');
      const scanEl = document.getElementById('scan');
      if (scanEl) scanEl.textContent = (scrollProgress * 9.999).toFixed(3);
      if (scanRef.current) scanRef.current.textContent = (scrollProgress * 9.999).toFixed(3);
    });
  }, []);

  // expose refs globally so the 3D scene can write live values without re-renders
  useEffect(() => {
    window.__telemetry = {
      setCamY: (v) => {
        if (camRef.current) camRef.current.textContent = v.toFixed(2) + 'm';
      },
      setRot: (v) => {
        if (rotRef.current) rotRef.current.textContent = v + '°';
      },
    };
    return () => {
      delete window.__telemetry;
    };
  }, []);

  return (
    <div className="telemetry">
      <span>
        SCROLL <b ref={pctRef}>000%</b>
      </span>
      <div className="bar" ref={barRef} />
      <span>
        CAM <b ref={camRef}>0.00m</b>
      </span>
      <span>
        ROT <b ref={rotRef}>0°</b>
      </span>
    </div>
  );
}
