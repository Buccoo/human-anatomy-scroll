import { useEffect, useRef } from 'react';
import { STOPS } from '../data/stops.js';
import { subscribe } from '../store.js';

export default function Rail() {
  const refs = useRef([]);

  useEffect(() => {
    return subscribe(({ activeStop }) => {
      refs.current.forEach((el, i) => {
        if (!el) return;
        el.classList.toggle('active', i === activeStop);
      });
    });
  }, []);

  const onClick = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className="rail">
      {STOPS.map((s, i) => (
        <button
          key={s.id}
          className="stop-row"
          ref={(el) => (refs.current[i] = el)}
          onClick={() => onClick(s.id)}
          aria-label={`Vai a ${s.name}`}
        >
          <span className="lbl">
            {s.index} · {s.name}
          </span>
          <span className="tick" />
        </button>
      ))}
    </nav>
  );
}
