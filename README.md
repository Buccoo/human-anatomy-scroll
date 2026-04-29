# VITRUVIA / 01 — Anatomia Muscolare

Esperienza scroll-driven full screen sull'anatomia muscolare umana. L'utente parte dalla testa e scende fino ai piedi, osservando il corpo in 3D mentre cinque stop narrativi evidenziano i muscoli principali con HUD futuristici.

## Stack

- **React 18** + **Vite 5**
- **React Three Fiber** + **drei** + **Three.js** per la scena 3D
- **GSAP + ScrollTrigger** per lo scroll-driven storytelling
- Font: Space Grotesk · Fraunces · JetBrains Mono

## Sviluppo locale

```bash
npm install
npm run dev
```

Apri http://localhost:5173.

## Build di produzione

```bash
npm run build
npm run preview
```

L'output finisce in `dist/`.

## Struttura del progetto

```
.
├── public/
│   └── assets/
│       └── human-anatomy.glb        # modello 3D (CC BY 4.0)
├── src/
│   ├── components/
│   │   ├── BgLayers.jsx             # grid + noise + vignette
│   │   ├── TopChrome.jsx            # brand + telemetria UTC
│   │   ├── Rail.jsx                 # mini-mappa stop laterale
│   │   ├── Telemetry.jsx            # scroll/cam/rot live readout
│   │   ├── Stage.jsx                # R3F Canvas + lights + Suspense
│   │   ├── Model.jsx                # GLB load + camera path + highlight
│   │   ├── Highlight.jsx            # overlay SVG ellisse cyan
│   │   ├── Hero.jsx
│   │   ├── Stop.jsx                 # HUD card per muscolo
│   │   ├── Scramble.jsx             # wrapper testo glitch
│   │   ├── Loading.jsx
│   │   └── Outro.jsx                # credits / licenza
│   ├── data/
│   │   └── stops.js                 # config dei 5 muscoli
│   ├── hooks/
│   │   ├── useScrollProgress.js     # GSAP ScrollTrigger → store
│   │   └── useScramble.js           # text scramble effect
│   ├── store.js                     # pub/sub scroll progress + active stop
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── vite.config.js
└── vercel.json
```

## Architettura

- **Scroll progress.** `useScrollProgress` registra un `ScrollTrigger` su `document.body` (`top top → bottom bottom`) e pubblica il `progress` 0..1 nello store globale (`src/store.js`). Lo store usa un piccolo pub/sub manuale: il React tree non si re-renderizza ad ogni frame.
- **Camera & rotazione.** `Model.jsx` legge il valore di scroll dentro `useFrame` e calcola interpolazione tra keyframes (testa → 5 stop → piedi). La camera scende verticalmente con padding sopra/sotto, il modello ruota lentamente con offset per stop.
- **Highlight muscolo.** Ogni stop definisce keyword di mesh-name (`deltoid`, `pectoral`, ecc). I mesh che combaciano ricevono un boost emissive cyan; gli altri vengono attenuati. In più un overlay SVG 2D ancorato in 3D al muscolo disegna un'ellisse cyan glow + ring tratteggiato che svanisce quando il muscolo è sul retro del modello.
- **Testo scramble.** `useScramble` esegue 14 iterazioni progressive di caratteri random che si stabilizzano sul testo finale, preservando l'HTML originale (italics, bold).
- **Ottimizzazioni performance.**
  - `useGLTF.preload('/assets/human-anatomy.glb')` per caricare il GLB in parallelo.
  - `<link rel="modulepreload">` sull'asset GLB in `index.html`.
  - `dpr={[1, 2]}` clampa il pixel-ratio.
  - Manual chunk split (`three`, `r3f`, `gsap`) in `vite.config.js`.
  - Materiali clonati una volta sola al load; emissive aggiornato in-place senza realloc.
  - Cache-control immutable lato Vercel sui file in `/assets/`.
  - `prefers-reduced-motion` rispettato.

## Deploy su Vercel

### Opzione 1 — CLI

```bash
npm i -g vercel
vercel
```

Al prompt:
- Setup and deploy → `Y`
- Link to existing project? → `N`
- Project name → un nome a scelta
- Override settings? → `N` (Vercel rileva Vite automaticamente)

Per andare in produzione:

```bash
vercel --prod
```

### Opzione 2 — GitHub + dashboard

1. Push del repo su GitHub.
2. Su https://vercel.com/new importa il repository.
3. Vercel rileva Vite. Build command = `npm run build`, output = `dist`.
4. Deploy.

`vercel.json` è già configurato con cache headers per il GLB e gli asset statici.

## Personalizzazione

- **Aggiungere/modificare un muscolo.** Edita `src/data/stops.js`: cambia `name`, `latin`, `rows`, `foot`, `anchor` (posizione 3D normalizzata 0..1), `shape` (raggi ellisse in unità mondo), `names` (keyword per mesh matching).
- **Cambiare la palette.** Le custom property CSS sono in `src/styles.css` (`:root`).
- **Sostituire il modello.** Sostituisci `public/assets/human-anatomy.glb` e aggiorna eventualmente la `targetHeight` in `src/components/Model.jsx`.

## Credits

> "Human-anatomy.glb" by **flixtlix**, licensed under **CC BY 4.0**.
> Source: https://skfb.ly/pCHD6
> License: https://creativecommons.org/licenses/by/4.0/
> Modified for interactive web experience and muscle highlighting.

Codice sorgente © VITRUVIA STUDIO 2026.
