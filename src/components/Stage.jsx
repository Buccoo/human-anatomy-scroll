import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import Model from './Model.jsx';
import Loading from './Loading.jsx';

function Lights() {
  return (
    <>
      <hemisphereLight args={[0x4a7fb0, 0x0a0f1c, 0.55]} />
      <directionalLight position={[3, 4, 4]} intensity={1.4} color={0xbfe4ff} />
      <directionalLight position={[-3, 2, -3]} intensity={1.0} color={0x38bdf8} />
      <pointLight position={[-2.5, 1.5, 2.5]} intensity={0.8} distance={12} color={0x67e8f9} />
      <spotLight
        position={[0, 6, 3]}
        intensity={0.4}
        distance={14}
        angle={Math.PI / 5}
        penumbra={0.6}
        decay={1.5}
        target-position={[0, 1, 0]}
      />
    </>
  );
}

export default function Stage() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Canvas
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          camera={{ fov: 22, near: 0.1, far: 100, position: [0, 1, 5.2] }}
          onCreated={({ scene }) => {
            scene.fog = new THREE.FogExp2(0x05070d, 0.045);
          }}
        >
          <Lights />
          <Suspense fallback={null}>
            <Model url="/assets/human-anatomy-opt.glb" onLoaded={() => setLoaded(true)} />
          </Suspense>
        </Canvas>
      </div>
      <Loading progress={loaded ? 1 : 0} done={loaded} />
    </>
  );
}
