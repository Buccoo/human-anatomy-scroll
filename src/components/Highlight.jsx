// Static SVG layer with two ellipses; their attributes are written
// imperatively from the R3F frame loop via window.__hilite refs.
export default function Highlight() {
  return (
    <svg id="hilite" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </radialGradient>
        <filter id="hb" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <ellipse id="hiblob" cx="-9999" cy="-9999" rx="0" ry="0" fill="url(#hg)" filter="url(#hb)" />
      <ellipse
        id="hiring"
        cx="-9999"
        cy="-9999"
        rx="0"
        ry="0"
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0"
      />
    </svg>
  );
}
