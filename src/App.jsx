import { STOPS } from './data/stops.js';
import BgLayers from './components/BgLayers.jsx';
import TopChrome from './components/TopChrome.jsx';
import Rail from './components/Rail.jsx';
import Telemetry from './components/Telemetry.jsx';
import Stage from './components/Stage.jsx';
import Highlight from './components/Highlight.jsx';
import Hero from './components/Hero.jsx';
import Stop from './components/Stop.jsx';
import Outro from './components/Outro.jsx';
import { useScrollProgress } from './hooks/useScrollProgress.js';

export default function App() {
  useScrollProgress();

  return (
    <>
      <BgLayers />
      <Stage />
      <Highlight />

      <TopChrome />
      <Rail />
      <Telemetry />

      <main>
        <Hero />
        {STOPS.map((s, i) => (
          <Stop key={s.id} stop={s} idx={i} />
        ))}
        <Outro />
      </main>
    </>
  );
}
