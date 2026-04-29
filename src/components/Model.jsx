import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { STOPS } from '../data/stops.js';
import { getState, setActiveStop } from '../store.js';

const HILITE = new THREE.Color(0x7dd3fc);

function nearestStop(t) {
  // hero=1 + N stops + outro=1 segments
  const N = STOPS.length;
  const segs = 1 + N + 1;
  const heroEnd = 1 / segs;
  const outroStart = 1 - 1 / segs;
  if (t < heroEnd) return { idx: -1, proximity: 0 };
  if (t > outroStart) return { idx: -2, proximity: 0 };
  const localT = (t - heroEnd) / (outroStart - heroEnd);
  const idxFloat = localT * N;
  const idx = Math.min(N - 1, Math.floor(idxFloat));
  const center = (idx + 0.5) / N;
  const proximity = 1 - Math.min(1, Math.abs(localT - center) * N * 1.4);
  return { idx, proximity: Math.max(0, proximity) };
}

export default function Model({ url, onLoaded }) {
  const { scene: gltfScene } = useGLTF(url);
  const { camera, size } = useThree();

  const rootRef = useRef();
  const haloRef = useRef();
  const anchorsRef = useRef([]);
  const meshesRef = useRef([]);
  const matchedRef = useRef([]);
  const loadedRef = useRef(false);
  const heightRef = useRef(1.8);
  const activeStopRef = useRef(-1);

  // Prepare a normalized clone of the GLTF scene (scale + center) once.
  const model = useMemo(() => {
    const m = gltfScene.clone(true);
    const meshes = [];
    m.traverse((o) => {
      if (o.isMesh) {
        meshes.push(o);
        if (o.material && 'metalness' in o.material) {
          o.material = o.material.clone();
          o.material.metalness = 0.15;
          o.material.roughness = 0.85;
          o.userData.baseEmissive = o.material.emissive
            ? o.material.emissive.clone()
            : new THREE.Color(0x000000);
          o.userData.baseEmissiveIntensity = o.material.emissiveIntensity ?? 1;
        }
      }
    });

    const bbox = new THREE.Box3().setFromObject(m);
    const sz = new THREE.Vector3();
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

    return { object: m, meshes, height: sz2.y };
  }, [gltfScene]);

  useEffect(() => {
    meshesRef.current = model.meshes;
    heightRef.current = model.height;

    // resolve matched meshes per stop by name keywords
    matchedRef.current = STOPS.map((s) =>
      model.meshes.filter((mesh) => {
        const n = (mesh.name || '').toLowerCase();
        return s.names.some((k) => n.includes(k));
      })
    );

    loadedRef.current = true;
    onLoaded?.();
  }, [model, onLoaded]);

  useFrame((_state, dt) => {
    if (!loadedRef.current || !rootRef.current) return;
    const clampedDt = Math.min(0.05, dt);

    const { scrollProgress } = getState();

    const H = heightRef.current;
    const yPosHero = H * 1.05;
    const yPosFeet = -H * 0.05;

    // Build keyframes — same logic as the prototype
    const N = STOPS.length;
    const segs = 1 + N + 1;
    const kfs = [{ t: 0, y: yPosHero, rot: 0, side: 0 }];
    STOPS.forEach((s, i) => {
      const t = (1 + i + 0.5) / segs;
      kfs.push({ t, y: s.focusY * H, rot: s.rotY, side: i % 2 === 0 ? 1 : -1 });
    });
    kfs.push({ t: 1, y: yPosFeet, rot: 0, side: 0 });

    let a = kfs[0];
    let b = kfs[kfs.length - 1];
    for (let i = 0; i < kfs.length - 1; i++) {
      if (scrollProgress >= kfs[i].t && scrollProgress <= kfs[i + 1].t) {
        a = kfs[i];
        b = kfs[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, b.t - a.t);
    const localK = (scrollProgress - a.t) / span;
    const ease = localK < 0.5 ? 2 * localK * localK : 1 - Math.pow(-2 * localK + 2, 2) / 2;
    const camTargetY = a.y + (b.y - a.y) * ease;
    const sideOffset = a.side + (b.side - a.side) * ease;
    const baseRot = a.rot + (b.rot - a.rot) * ease;

    const slowRot = scrollProgress * Math.PI * 1.4;
    rootRef.current.rotation.y +=
      (slowRot + baseRot - rootRef.current.rotation.y) * Math.min(1, clampedDt * 3.5);

    const camOffsetX = sideOffset * 0.35;
    const edgeBoost = Math.max(0, 1 - Math.min(scrollProgress, 1 - scrollProgress) * 4);
    const camDist = 3.0 - 0.5 * Math.sin(scrollProgress * Math.PI) + edgeBoost * 1.8;

    camera.position.x += (camOffsetX - camera.position.x) * Math.min(1, clampedDt * 3);
    camera.position.y += (camTargetY - camera.position.y) * Math.min(1, clampedDt * 3);
    camera.position.z += (camDist - camera.position.z) * Math.min(1, clampedDt * 3);
    camera.lookAt(0, camTargetY, 0);

    const ns = nearestStop(scrollProgress);
    const stopIdx = ns.idx >= 0 ? ns.idx : -1;
    const intensity = ns.proximity || 0;

    if (stopIdx !== activeStopRef.current) {
      activeStopRef.current = stopIdx;
      setActiveStop(stopIdx, intensity);
    } else if (stopIdx >= 0) {
      setActiveStop(stopIdx, intensity);
    }

    // Apply per-mesh highlight
    const matched = stopIdx >= 0 ? matchedRef.current[stopIdx] : [];
    const activeSet = new Set(matched);
    meshesRef.current.forEach((m) => {
      const mat = m.material;
      if (!mat || !('emissive' in mat)) return;
      const baseE = m.userData.baseEmissive || new THREE.Color(0x000000);
      const baseI = m.userData.baseEmissiveIntensity ?? 1;
      if (stopIdx < 0 || matched.length === 0) {
        mat.emissive.copy(baseE);
        mat.emissiveIntensity = baseI;
      } else if (activeSet.has(m)) {
        mat.emissive.copy(HILITE);
        mat.emissiveIntensity = baseI + 1.2 * intensity;
      } else {
        mat.emissive.copy(baseE);
        mat.emissiveIntensity = baseI * (1 - 0.4 * intensity);
      }
    });

    if (haloRef.current) {
      haloRef.current.material.opacity = 0.04 + 0.06 * intensity;
    }

    // Update SVG highlight overlay
    const blob = document.getElementById('hiblob');
    const ring = document.getElementById('hiring');
    if (blob && ring) {
      if (stopIdx < 0) {
        blob.setAttribute('rx', 0);
        blob.setAttribute('ry', 0);
        ring.setAttribute('opacity', 0);
      } else {
        const s = STOPS[stopIdx];
        const a3 = anchorsRef.current[stopIdx];
        if (a3) {
          const v = new THREE.Vector3();
          a3.getWorldPosition(v);
          const worldPos = v.clone();
          v.project(camera);
          const sx = (v.x * 0.5 + 0.5) * size.width;
          const sy = (-v.y * 0.5 + 0.5) * size.height;

          const localFront = new THREE.Vector3(0, 0, 1).applyQuaternion(
            rootRef.current.quaternion
          );
          const toCam = camera.position.clone().sub(worldPos).normalize();
          const facing = localFront.dot(toCam);
          const frontFactor = Math.max(0, Math.min(1, (facing + 0.1) * 1.3));

          const dist = camera.position.distanceTo(worldPos);
          const pxPerUnit =
            size.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / dist;
          const rx = s.shape.rx * pxPerUnit;
          const ry = s.shape.ry * pxPerUnit;

          const op = intensity * frontFactor;
          blob.setAttribute('cx', sx);
          blob.setAttribute('cy', sy);
          blob.setAttribute('rx', rx);
          blob.setAttribute('ry', ry);
          blob.setAttribute('opacity', op.toFixed(3));
          ring.setAttribute('cx', sx);
          ring.setAttribute('cy', sy);
          ring.setAttribute('rx', rx * 1.05);
          ring.setAttribute('ry', ry * 1.05);
          ring.setAttribute('opacity', (op * 0.7).toFixed(3));
        }
      }
    }

    // Telemetry write
    if (window.__telemetry) {
      window.__telemetry.setCamY(camera.position.y);
      window.__telemetry.setRot(
        Math.round(THREE.MathUtils.radToDeg(rootRef.current.rotation.y)) % 360
      );
    }
  });

  return (
    <group ref={rootRef}>
      <mesh ref={haloRef} rotation-x={-Math.PI / 2} position-y={-0.005}>
        <circleGeometry args={[2.6, 64]} />
        <meshBasicMaterial color={0x7dd3fc} transparent opacity={0.06} side={THREE.DoubleSide} />
      </mesh>

      <primitive object={model.object} />

      {STOPS.map((s, i) => (
        <object3D
          key={s.id}
          ref={(el) => (anchorsRef.current[i] = el)}
          position={[s.anchor.x * model.height, s.anchor.y * model.height, s.anchor.z * model.height]}
        />
      ))}
    </group>
  );
}

useGLTF.preload('/assets/human-anatomy.glb');
