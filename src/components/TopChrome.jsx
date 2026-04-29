import { useEffect, useState } from 'react';

function fmtUTC(d) {
  return d.toUTCString().split(' ')[4];
}

export default function TopChrome() {
  const [utc, setUtc] = useState(fmtUTC(new Date()));
  const [subj] = useState(() => 'M-' + String(Math.floor(Math.random() * 900) + 100));

  useEffect(() => {
    const id = setInterval(() => setUtc(fmtUTC(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="chrome">
      <div className="brand">
        <span className="dot" />
        <span>VITRUVIA · 01</span>
      </div>
      <div className="meta">
        <span>
          SUBJECT <b>{subj}</b>
        </span>
        <span>
          SCAN <b id="scan">0.000</b>
        </span>
        <span>
          UTC <b>{utc}</b>
        </span>
      </div>
    </header>
  );
}
