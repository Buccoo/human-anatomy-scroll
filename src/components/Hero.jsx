export default function Hero() {
  return (
    <section className="hero panel">
      <div className="hero-grid">
        <div>
          <div className="eyebrow">Atlas / Vol. 01 · Apparato Muscolare</div>
          <h1 className="display">
            Il corpo,
            <br />
            letto come un
            <br />
            <em>manoscritto.</em>
          </h1>
        </div>
        <aside className="hero-side">
          <p>// 01 / Cinque stop. Cinque muscoli. Una discesa cinematica dalla calotta cranica al tarso.</p>
          <p>// 02 / Modello tridimensionale referenziato; sezione olografica generata in tempo reale.</p>
          <p>// 03 / Scorri verso il basso per iniziare la sequenza.</p>
          <a className="hero-cta" href="#stop-1">
            Inizia la discesa <span className="arrow">↓</span>
          </a>
        </aside>
      </div>
    </section>
  );
}
