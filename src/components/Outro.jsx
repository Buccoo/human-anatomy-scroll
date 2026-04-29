export default function Outro() {
  return (
    <section className="outro panel" id="outro">
      <div className="eyebrow">// end of sequence</div>
      <h2 className="outro-title">
        Cinque stop. <em>Una</em> macchina
        <br />
        di carne e geometria.
      </h2>

      <div className="credits">
        <div>
          <h4>Asset 3D</h4>
          <p>
            “Human-anatomy.glb”
            <br />
            by <b style={{ color: 'var(--ink)' }}>flixtlix</b>
          </p>
          <p style={{ marginTop: 8 }}>
            <a href="https://skfb.ly/pCHD6" target="_blank" rel="noopener noreferrer">
              skfb.ly/pCHD6 ↗
            </a>
          </p>
        </div>
        <div>
          <h4>Licenza</h4>
          <p>CC BY 4.0</p>
          <p style={{ marginTop: 8 }}>
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              creativecommons.org ↗
            </a>
          </p>
        </div>
        <div>
          <h4>Modifiche</h4>
          <p>Modified for interactive web experience and muscle highlighting.</p>
        </div>
        <div>
          <h4>Stack</h4>
          <p>
            React · Vite · React Three Fiber
            <br />
            GSAP ScrollTrigger
            <br />
            Space Grotesk · Fraunces · JetBrains Mono
          </p>
        </div>
        <div className="full">
          © VITRUVIA STUDIO 2026 · This page is an editorial showcase. The 3D model belongs to its
          original author and is used under CC BY 4.0. Source: https://skfb.ly/pCHD6 — License:
          https://creativecommons.org/licenses/by/4.0/ — Modified for interactive web experience and
          muscle highlighting.
        </div>
      </div>
    </section>
  );
}
