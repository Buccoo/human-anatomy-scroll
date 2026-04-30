export default function Highlight() {
  return (
    <svg id="hilite" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hg" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#ff2a1a" stopOpacity="0.70" />
          <stop offset="45%"  stopColor="#e03020" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#c01a0a" stopOpacity="0"    />
        </radialGradient>

        <radialGradient id="hgcore" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#ffaa99" stopOpacity="0.55" />
          <stop offset="60%"  stopColor="#ff4433" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#ff2a1a" stopOpacity="0"    />
        </radialGradient>

        <filter id="hb" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>

        <filter id="hbcore" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      <ellipse id="hiblob"      cx="-9999" cy="-9999" rx="0" ry="0"
               fill="url(#hg)"     filter="url(#hb)" />

      <ellipse id="hiblobcore"  cx="-9999" cy="-9999" rx="0" ry="0"
               fill="url(#hgcore)" filter="url(#hbcore)" />

      <ellipse id="hiring"      cx="-9999" cy="-9999" rx="0" ry="0"
               fill="none" stroke="#ff3322" strokeWidth="1.2"
               strokeDasharray="4 5" opacity="0" />

      <ellipse id="hiringouter" cx="-9999" cy="-9999" rx="0" ry="0"
               fill="none" stroke="#e02010" strokeWidth="0.5"
               strokeDasharray="1 8" opacity="0" />

      <line id="hiscan" x1="0" y1="-9999" x2="0" y2="-9999"
            stroke="#ff3322" strokeWidth="0.8" opacity="0" />
    </svg>
  );
}
