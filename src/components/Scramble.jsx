import { useScramble } from '../hooks/useScramble.js';

export default function Scramble({ active, html, as = 'span', delay = 0, className }) {
  const Tag = as;
  const ref = useScramble(active, html, delay);
  return <Tag ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
