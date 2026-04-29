import { useEffect, useRef, useState } from 'react';
import Scramble from './Scramble.jsx';

export default function Stop({ stop, idx }) {
  const sectionRef = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          setActive(e.isIntersecting && e.intersectionRatio > 0.45);
        });
      },
      { threshold: [0, 0.45, 0.7] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const titleHtml = stop.nameItalic ? `${stop.name} <em>${stop.nameItalic}</em>` : stop.name;

  return (
    <section
      className="stop panel"
      id={stop.id}
      data-side={stop.side}
      data-stop={idx}
      ref={sectionRef}
    >
      <div className={`hud${active ? ' in' : ''}`} data-style={stop.style}>
        <div className="hud-line" />
        <span className="hud-index">{stop.index}</span>
        <div className="hud-card">
          <span className="br-tl" />
          <span className="br-tr" />
          <span className="br-bl" />
          <span className="br-br" />
          <div className="hud-head">
            <span>{stop.head}</span>
            <span className="live">LIVE SCAN</span>
          </div>
          <Scramble active={active} html={stop.latin} as="div" className="hud-latin" delay={120} />
          <Scramble active={active} html={titleHtml} as="h2" className="hud-name" delay={210} />
          <div className="hud-rows">
            {stop.rows.map((row, i) => (
              <div className="hud-row" key={i}>
                <div className="k">{row.k}</div>
                <Scramble
                  active={active}
                  html={row.v}
                  as="div"
                  className="v"
                  delay={300 + i * 90}
                />
              </div>
            ))}
          </div>
          <div className="hud-foot">
            {stop.foot.map((f, i) => (
              <span key={i}>
                {f.k} <b>{f.v}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
