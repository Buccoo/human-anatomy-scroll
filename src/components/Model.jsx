import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { STOPS } from '../data/stops.js';
import { setActiveStop } from '../store.js';
import MuscleLayer from './MuscleLayer.jsx';

useGLTF.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

// ── Segment matching for nearest stop ────────────────────────────────────────
function nearestStop(t) {
  const N = STOPS.length;
  const segs = 1 + N + 1;
  const heroEnd = 1 / segs;
  const outroStart = 1 - 1 / segs;
  if (t < heroEnd) return { idx: -1, proximity: 0 };
  if (t > outroStart) return { idx: -2, proximity: 0 };
  const localT = (t - heroEnd) / (outroStart - heroEnd);
  const idx = Math.min(N - 1, Math.floor(localT * N));
  const center = (idx + 0.5) / N;
  const proximity = Math.max(0, 1 - Math.min(1, Math.abs(localT - center) * N * 1.4));
  return { idx, proximity };
}

export default function Model({ url, onLoaded }) {
  const { scene: gltfScene } = useGLTF(url);
  const { camera, size } = useThree();

  const rootRef    = useRef();
  const haloRef    = useRef();
  const anchorsRef = useRef([]);

  const spring = useRef({
    camX: 0, camY: 1.0, camZ: 5.2, rotY: 0, scrollT: 0,
  });

  // Clone scene once. Body acts as "context silhouette" — slightly dimmer
  // so the procedural muscle layer above it pops in red.
  const { object: model, height: MODEL_HEIGHT } = useMemo(() => {
    const m = gltfScene.clone(true);
    const bbox = new THREE.Box3().setFromObject(m);
    const sz   = new THREE.Vector3();
    bbox.getSize(sz);

    const targetHeight = 4.6;
    const scale = targetHeight / sz.y;
    m.scale.setScalar(scale);

    const bbox2 = new THREE.Box3().setFromObject(m);
    const center = new THREE.Vector3();
    bbox2.getCenter(center);
    const sz2 = new THREE.Vector3();
    bbox2.getSize(sz2);

    m.position.y -= bbox2.min.y;
    m.position.x -= center.x;
    m.position.z -= center.z;

    m.traverse((o) => {
      if (!o.isMesh) return;
      const tweak = (mat) => {
        const c = mat.clone();
        c.metalness = 0.15;
        c.roughness = 0.85;
        return c;
      };
      o.material = Array.isArray(o.material) ? o.material.map(tweak) : tweak(o.material);
    });

    return { object: m, height: sz2.y };
  }, [gltfScene]);

  useEffect(() => { onLoaded?.(); }, [model, onLoaded]);

  useFrame((_state, dt) => {
    if (!rootRef.current) return;
    const s   = spring.current;
    const cDt = Math.min(0.05, dt);

    const rawT = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    s.scrollT += (rawT - s.scrollT) * Math.min(1, cDt * 7);
    const t = s.scrollT;

    // ── Camera keyframes ─────────────────────────────────────────────────────
    const H        = MODEL_HEIGHT;
    const yPosHero = H * 1.05;
    const yPosFeet = -H * 0.05;
    const N        = STOPS.length;
    const segs     = 1 + N + 1;
    const kfs      = [{ t: 0, y: yPosHero, rot: 0, side: 0 }];
    STOPS.forEach((stop, i) => {
      kfs.push({ t: (1 + i + 0.5) / segs, y: stop.focusY * H, rot: stop.rotY, side: i % 2 === 0 ? 1 : -1 });
    });
    kfs.push({ t: 1, y: yPosFeet, rot: 0, side: 0 });

    let a = kfs[0], b = kfs[kfs.length - 1];
    for (let i = 0; i < kfs.length - 1; i++) {
      if (t >= kfs[i].t && t <= kfs[i + 1].t) { a = kfs[i]; b = kfs[i + 1]; break; }
    }
    const span       = Math.max(0.0001, b.t - a.t);
    const lk         = (t - a.t) / span;
    const ease       = lk < 0.5 ? 2 * lk * lk : 1 - Math.pow(-2 * lk + 2, 2) / 2;
    const tgtCamY    = a.y + (b.y - a.y) * ease;
    const sideOffset = a.side + (b.side - a.side) * ease;
    const baseRot    = a.rot + (b.rot - a.rot) * ease;
    const edgeBoost  = Math.max(0, 1 - Math.min(t, 1 - t) * 4);
    const tgtCamZ    = 3.0 - 0.5 * Math.sin(t * Math.PI) + edgeBoost * 1.8;
    const tgtCamX    = sideOffset * 0.35;
    const tgtRotY    = t * Math.PI * 1.4 + baseRot;

    // Exponential smoothing — mathematically cannot overshoot
    const f = 1 - Math.exp(-8 * cDt);
    s.camX += (tgtCamX - s.camX) * f;
    s.camY += (tgtCamY - s.camY) * f;
    s.camZ += (tgtCamZ - s.camZ) * f;
    s.rotY += (tgtRotY - s.rotY) * f;

    camera.position.set(s.camX, s.camY, s.camZ);
    camera.lookAt(0, s.camY, 0);
    rootRef.current.rotation.y = s.rotY;

    // ── Active stop ──────────────────────────────────────────────────────────
    const ns        = nearestStop(t);
    const stopIdx   = ns.idx >= 0 ? ns.idx : -1;
    const intensity = ns.proximity || 0;
    setActiveStop(stopIdx, intensity);

    if (haloRef.current) {
      haloRef.current.material.opacity = 0.04 + 0.06 * intensity;
    }

    // ── 2D SVG overlay (light scanner ring around the active muscle) ─────────
    const ring      = document.getElementById('hiring');
    const ringouter = document.getElementById('hiringouter');
    const scan      = document.getElementById('hiscan');
    const blob      = document.getElementById('hiblob');
    const blobcore  = document.getElementById('hiblobcore');

    const hide = () => {
      [blob, blobcore, ring, ringouter].forEach(el => { if (el) el.setAttribute('opacity', 0); });
      if (scan) scan.setAttribute('opacity', 0);
    };

    if (!ring) { /* noop */ } else if (stopIdx < 0) {
      hide();
    } else {
      const anchor = anchorsRef.current[stopIdx];
      if (anchor) {
        const v = new THREE.Vector3();
        anchor.getWorldPosition(v);
        const wp = v.clone();
        v.project(camera);
        const sx = (v.x * 0.5 + 0.5) * size.width;
        const sy = (-v.y * 0.5 + 0.5) * size.height;

        const localFront  = new THREE.Vector3(0, 0, 1).applyQuaternion(rootRef.current.quaternion);
        const toCam       = camera.position.clone().sub(wp).normalize();
        const frontFactor = Math.max(0, Math.min(1, (localFront.dot(toCam) + 0.1) * 1.3));

        const dist      = camera.position.distanceTo(wp);
        const pxPerUnit = (size.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))) / dist;
        const stop      = STOPS[stopIdx];
        const rx        = stop.shape.rx * pxPerUnit * 1.45;
        const ry        = stop.shape.ry * pxPerUnit * 1.45;
        const op        = intensity * frontFactor;

        // Just thin scanner rings — no fill blob (the 3D muscle mesh provides the color)
        if (blob)     blob.setAttribute('opacity', 0);
        if (blobcore) blobcore.setAttribute('opacity', 0);

        ring.setAttribute('cx', sx); ring.setAttribute('cy', sy);
        ring.setAttribute('rx', rx); ring.setAttribute('ry', ry);
        ring.setAttribute('opacity', (op * 0.85).toFixed(3));

        if (ringouter) {
          ringouter.setAttribute('cx', sx); ringouter.setAttribute('cy', sy);
          ringouter.setAttribute('rx', rx * 1.15); ringouter.setAttribute('ry', ry * 1.15);
          ringouter.setAttribute('opacity', (op * 0.45).toFixed(3));
        }

        if (scan) {
          const scanY  = sy + Math.sin(Date.now() * 0.002) * ry * 0.65;
          const scanX1 = sx - rx * 0.92;
          const scanX2 = sx + rx * 0.92;
          scan.setAttribute('x1', scanX1); scan.setAttribute('x2', scanX2);
          scan.setAttribute('y1', scanY);  scan.setAttribute('y2', scanY);
          scan.setAttribute('opacity', (op * 0.6).toFixed(3));
        }
      }
    }

    if (window.__telemetry) {
      window.__telemetry.setCamY(camera.position.y);
      window.__telemetry.setRot(Math.round(THREE.MathUtils.radToDeg(s.rotY)) % 360);
    }
    const scanEl = document.getElementById('scan');
    if (scanEl) scanEl.textContent = (t * 9.999).toFixed(3);
  });

  return (
    <group ref={rootRef}>
      <mesh ref={haloRef} rotation-x={-Math.PI / 2} position-y={-0.005}>
        <circleGeometry args={[2.6, 64]} />
        <meshBasicMaterial color={0x7dd3fc} transparent opacity={0.06} side={THREE.DoubleSide} />
      </mesh>

      {/* Body — silhouette / context */}
      <primitive object={model} />

      {/* Per-muscle precise highlight layer — rotates with the body */}
      <MuscleLayer height={MODEL_HEIGHT} />

      {STOPS.map((s, i) => (
        <object3D
          key={s.id}
          ref={(el) => (anchorsRef.current[i] = el)}
          position={[
            s.anchor.x * MODEL_HEIGHT,
            s.anchor.y * MODEL_HEIGHT,
            s.anchor.z * MODEL_HEIGHT,
          ]}
        />
      ))}
    </group>
  );
}

useGLTF.preload('/assets/human-anatomy-opt.glb');
