// Static SVG layer. Attributes are written imperatively from the R3F frame
// loop via getElementById — zero React re-renders, zero latency.
export default function Highlight() {
  return (
    <svg id="hilite" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Main radial glow fill */}
        <radialGradient id="hg" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#7dd3fc" stopOpacity="0.65" />
          <stop offset="45%"  stopColor="#38bdf8" stopOpacity="0.30" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0"    />
        </radialGradient>

        {/* Sharper inner core */}
        <radialGradient id="hgcore" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#e0f7ff" stopOpacity="0.45" />
          <stop offset="60%"  stopColor="#7dd3fc" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0"    />
        </radialGradient>

        {/* Blur for outer glow */}
        <filter id="hb" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>

        {/* Tighter blur for inner core */}
        <filter id="hbcore" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* Outer soft glow blob */}
      <ellipse id="hiblob"     cx="-9999" cy="-9999" rx="0" ry="0"
               fill="url(#hg)"     filter="url(#hb)" />

      {/* Inner bright core */}
      <ellipse id="hiblobcore" cx="-9999" cy="-9999" rx="0" ry="0"
               fill="url(#hgcore)" filter="url(#hbcore)" />

      {/* Dashed perimeter ring */}
      <ellipse id="hiring"     cx="-9999" cy="-9999" rx="0" ry="0"
               fill="none" stroke="#7dd3fc" strokeWidth="1.2"
               strokeDasharray="4 5" opacity="0" />

      {/* Outer thin ring */}
      <ellipse id="hiringouter" cx="-9999" cy="-9999" rx="0" ry="0"
               fill="none" stroke="#38bdf8" strokeWidth="0.5"
               strokeDasharray="1 8" opacity="0" />

      {/* Horizontal scanner line (written as a line element, moved by JS) */}
      <line id="hiscan" x1="0" y1="-9999" x2="0" y2="-9999"
            stroke="#7dd3fc" strokeWidth="0.8" opacity="0" />
    </svg>
  );
}
