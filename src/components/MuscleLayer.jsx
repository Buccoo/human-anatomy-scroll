import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STOPS } from '../data/stops.js';
import { getState } from '../store.js';

// Each muscle is a procedurally-generated Three.js mesh — guaranteed
// pixel-precise highlight because the geometry IS the muscle boundary.
//
// Coordinate convention: positions are in model-local space, where
// y is normalized 0..1 (feet to head) — multiplied by MODEL_HEIGHT in render.

// ── Geometry builders ───────────────────────────────────────────────────────

function makeDeltoid() {
  // Rounded shoulder cap — half-sphere, slightly flattened
  const g = new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 1.7);
  g.scale(1.0, 1.05, 0.85);
  return g;
}

function makePectoral() {
  // Wide shield-like ellipsoid on the chest — single mesh covering both pecs
  const g = new THREE.SphereGeometry(1, 28, 18);
  g.scale(1.6, 0.85, 0.55);
  return g;
}

function makeBiceps() {
  // Classic muscle bulge — capsule with elongated form
  const g = new THREE.CapsuleGeometry(1, 1.6, 10, 16);
  g.scale(0.45, 1, 0.55);
  return g;
}

function makeRectusAbdominis() {
  // Six-pack: 6 rounded boxes arranged in 2 cols × 3 rows
  const out = new THREE.BufferGeometry();
  const positions = [];
  const normals = [];
  const indices = [];
  let baseIdx = 0;

  const boxW = 0.35, boxH = 0.32, boxD = 0.18;
  const gapX = 0.03, gapY = 0.06;

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = (col === 0 ? -1 : 1) * (boxW / 2 + gapX / 2);
      const cy = (row - 1) * (boxH + gapY);
      const cz = 0;

      // 8 corners of a rounded box (simplified — just box)
      const w = boxW / 2, h = boxH / 2, d = boxD / 2;
      const verts = [
        // front face
        cx - w, cy - h, cz + d,
        cx + w, cy - h, cz + d,
        cx + w, cy + h, cz + d,
        cx - w, cy + h, cz + d,
        // back face
        cx - w, cy - h, cz - d,
        cx + w, cy - h, cz - d,
        cx + w, cy + h, cz - d,
        cx - w, cy + h, cz - d,
      ];
      const norms = [
        0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
        0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
      ];
      const idx = [
        0,1,2, 0,2,3,        // front
        4,6,5, 4,7,6,        // back
        0,4,5, 0,5,1,        // bottom
        2,6,7, 2,7,3,        // top
        0,3,7, 0,7,4,        // left
        1,5,6, 1,6,2,        // right
      ].map(i => i + baseIdx);
      positions.push(...verts);
      normals.push(...norms);
      indices.push(...idx);
      baseIdx += 8;
    }
  }
  out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute('normal',   new THREE.Float32BufferAttribute(normals,   3));
  out.setIndex(indices);
  return out;
}

function makeQuadriceps() {
  // Large bulging muscle on front of thigh — elongated capsule
  const g = new THREE.CapsuleGeometry(1, 2.0, 10, 16);
  g.scale(0.55, 1, 0.7);
  return g;
}

// ── Per-muscle setup data ───────────────────────────────────────────────────
// pos, scale, rot are in model-local space (y normalized to height H).
// pair=true → mirrored copy at -x
const MUSCLE_DEFS = {
  'stop-1': { // Deltoide
    geom: makeDeltoid, pair: true,
    pos:   [0.085, 0.85, 0.04],
    scale: [0.085, 0.085, 0.085],
    rot:   [0, 0, -0.35],
  },
  'stop-2': { // Pettorale maggiore (single, both sides)
    geom: makePectoral, pair: false,
    pos:   [0.0, 0.74, 0.16],
    scale: [0.10, 0.10, 0.10],
    rot:   [0.05, 0, 0],
  },
  'stop-3': { // Bicipite brachiale
    geom: makeBiceps, pair: true,
    pos:   [0.115, 0.62, 0.06],
    scale: [0.055, 0.055, 0.055],
    rot:   [0, 0, 0],
  },
  'stop-4': { // Retto addominale (single)
    geom: makeRectusAbdominis, pair: false,
    pos:   [0.0, 0.50, 0.15],
    scale: [0.18, 0.18, 0.18],
    rot:   [0, 0, 0],
  },
  'stop-5': { // Quadricipite femorale
    geom: makeQuadriceps, pair: true,
    pos:   [0.045, 0.30, 0.10],
    scale: [0.07, 0.07, 0.07],
    rot:   [0, 0, 0.05],
  },
};

// ── Component ───────────────────────────────────────────────────────────────
export default function MuscleLayer({ height }) {
  const groupRefs = useRef({});

  // Build geometries once
  const geometries = useMemo(() => {
    const g = {};
    Object.entries(MUSCLE_DEFS).forEach(([id, def]) => {
      g[id] = def.geom();
    });
    return g;
  }, []);

  // Cleanup geometries on unmount
  useEffect(() => () => {
    Object.values(geometries).forEach((g) => g.dispose());
  }, [geometries]);

  // Animate per-frame: only the active muscle is visible & glowing
  useFrame(() => {
    const { activeStop } = getState();
    const activeId = activeStop >= 0 ? STOPS[activeStop]?.id : null;

    Object.entries(groupRefs.current).forEach(([id, group]) => {
      if (!group) return;
      const isActive = id === activeId;
      group.visible = isActive;
      if (!isActive) return;
      group.traverse((o) => {
        if (o.isMesh && o.material) {
          o.material.opacity = 0.92;
          o.material.emissiveIntensity = 1.6;
        }
      });
    });
  });

  return (
    <group>
      {Object.entries(MUSCLE_DEFS).map(([id, def]) => {
        const [px, py, pz] = def.pos;
        const [sx, sy, sz] = def.scale;
        const [rx, ry, rz] = def.rot;
        const wx = px * height;
        const wy = py * height;
        const wz = pz * height;
        const wsx = sx * height;
        const wsy = sy * height;
        const wsz = sz * height;

        const renderMesh = (mirrored) => (
          <mesh
            geometry={geometries[id]}
            position={[mirrored ? -wx : wx, wy, wz]}
            scale={[wsx, wsy, wsz]}
            rotation={[rx, ry, mirrored ? -rz : rz]}
            renderOrder={2}
          >
            <meshStandardMaterial
              color={0xb01010}
              emissive={0xff2a1a}
              emissiveIntensity={1.6}
              roughness={0.55}
              metalness={0.05}
              transparent
              opacity={0.92}
              depthTest
              depthWrite={false}
            />
          </mesh>
        );

        return (
          <group key={id} ref={(el) => (groupRefs.current[id] = el)} visible={false}>
            {renderMesh(false)}
            {def.pair && renderMesh(true)}
          </group>
        );
      })}
    </group>
  );
}
