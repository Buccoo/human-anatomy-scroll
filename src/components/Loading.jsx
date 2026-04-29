import { useEffect, useState } from 'react';

export default function Loading({ progress, done }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const id = setTimeout(() => setHidden(true), 900);
    return () => clearTimeout(id);
  }, [done]);

  if (hidden) return null;

  return (
    <div className={`stage-loading${done ? ' done' : ''}`}>
      <div>
        LOADING ANATOMY MODEL · <span>{Math.round(progress * 100)}%</span>
      </div>
      <div className="pulse" />
    </div>
  );
}
