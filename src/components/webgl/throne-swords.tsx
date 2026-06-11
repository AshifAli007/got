"use client";

import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const COUNT = 860;
const VORTEX = 260; // last N swords perpetually orbit the throne
const THRONE = COUNT - VORTEX;
const CW = 200;
const CH = 240;

/** Stylized Iron Throne silhouette (white on black) used to place swords. */
function drawThrone(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, CW, CH);
  ctx.fillStyle = "#fff";

  const tri = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
  };

  // back panel
  ctx.beginPath();
  ctx.moveTo(58, 150);
  ctx.lineTo(64, 72);
  ctx.lineTo(136, 72);
  ctx.lineTo(142, 150);
  ctx.closePath();
  ctx.fill();

  // crown of blades rising from the back
  for (let i = 0; i < 11; i++) {
    const x = 64 + i * 7.3;
    const top = 26 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 34;
    tri(x - 3.4, 80, x + 3.4, 80, x, top);
  }
  // angled side blades
  tri(58, 96, 44, 60, 66, 92);
  tri(142, 96, 156, 60, 134, 92);
  tri(54, 122, 38, 98, 64, 116);
  tri(146, 122, 162, 98, 136, 116);

  // armrests
  ctx.fillRect(52, 138, 18, 24);
  ctx.fillRect(130, 138, 18, 24);
  tri(52, 138, 70, 138, 62, 124);
  tri(130, 138, 148, 138, 138, 124);

  // seat
  ctx.fillRect(64, 150, 72, 20);

  // stepped pedestal
  ctx.beginPath();
  ctx.moveTo(60, 170);
  ctx.lineTo(140, 170);
  ctx.lineTo(128, 200);
  ctx.lineTo(72, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(68, 200, 64, 10);
  ctx.fillRect(58, 210, 84, 10);
}

/** One sword pointing up the +Y axis, merged into a single geometry. */
function makeSwordGeometry() {
  const blade = new THREE.BoxGeometry(0.05, 1.05, 0.014);
  blade.translate(0, 0.62, 0);
  // fuller bevel near the tip for a little shape
  const tip = new THREE.ConeGeometry(0.035, 0.16, 4);
  tip.translate(0, 1.22, 0);
  const guard = new THREE.BoxGeometry(0.24, 0.05, 0.06);
  guard.translate(0, 0.09, 0);
  const grip = new THREE.BoxGeometry(0.035, 0.2, 0.035);
  grip.translate(0, -0.03, 0);
  const pommel = new THREE.BoxGeometry(0.06, 0.06, 0.06);
  pommel.translate(0, -0.15, 0);
  const merged = mergeGeometries([blade, tip, guard, grip, pommel], false);
  // recenter so instances pivot near the grip
  merged.translate(0, -0.35, 0);
  merged.computeVertexNormals();
  return merged;
}

type Item = {
  sp: THREE.Vector3; // scattered position
  sq: THREE.Quaternion; // scattered rotation
  tp: THREE.Vector3; // target position (in throne)
  tq: THREE.Quaternion; // target rotation
  scale: number;
  speed: number;
  // vortex-only orbit params
  orbit: boolean;
  radius: number;
  angle: number;
  ySwirl: number;
  orbitSpeed: number;
};

function buildItems(): Item[] {
  const samples: [number, number][] = [];
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = CW;
    c.height = CH;
    const ctx = c.getContext("2d");
    if (ctx) {
      drawThrone(ctx);
      const { data } = ctx.getImageData(0, 0, CW, CH);
      for (let py = 0; py < CH; py += 1) {
        for (let px = 0; px < CW; px += 1) {
          if (data[(py * CW + px) * 4] > 128) samples.push([px, py]);
        }
      }
    }
  }

  const SCALE = 7.2;
  const e = new THREE.Euler();
  const items: Item[] = [];

  for (let i = 0; i < COUNT; i++) {
    const orbit = i >= THRONE;

    const [px, py] = samples.length
      ? samples[(Math.random() * samples.length) | 0]
      : [CW / 2, CH / 2];

    const x = ((px - CW / 2) / CH) * SCALE;
    const y = ((CH / 2 - py) / CH) * SCALE;
    const z = (Math.random() - 0.5) * 1.5;
    const tp = new THREE.Vector3(x, y, z);

    // blades fan outward (lean away from the centre) + jitter for chaos
    const lean = -x * 0.16 + (Math.random() - 0.5) * 0.5;
    const pitch = (Math.random() - 0.5) * 0.45;
    const yaw = (Math.random() - 0.5) * 0.8;
    const tq = new THREE.Quaternion().setFromEuler(e.set(pitch, yaw, lean));

    // scattered in a turbulent shell
    const rr = 8 + Math.random() * 7;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    const sp = new THREE.Vector3(
      rr * Math.sin(ph) * Math.cos(th),
      rr * Math.sin(ph) * Math.sin(th),
      rr * Math.cos(ph)
    );
    const sq = new THREE.Quaternion().setFromEuler(
      e.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28)
    );

    items.push({
      sp,
      sq,
      tp,
      tq,
      scale: orbit ? 0.55 + Math.random() * 0.5 : 0.7 + Math.random() * 0.6,
      speed: 0.6 + Math.random() * 0.8,
      orbit,
      radius: 4 + Math.random() * 3.2,
      angle: Math.random() * Math.PI * 2,
      ySwirl: -1.2 + Math.random() * 5.2,
      orbitSpeed: 0.35 + Math.random() * 0.5,
    });
  }
  return items;
}

const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const UP = new THREE.Vector3(0, 1, 0);

function ThroneField({ progressRef }: { progressRef: RefObject<number> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geom = useMemo(makeSwordGeometry, []);
  const items = useMemo(buildItems, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);
  const { camera } = useThree();

  useFrame((state) => {
    const im = mesh.current;
    if (!im) return;
    const p = ease(progressRef.current ?? 0);
    const t = state.clock.elapsedTime;

    for (let i = 0; i < COUNT; i++) {
      const it = items[i];

      if (it.orbit) {
        // perpetual vortex: blades circle the throne, tightening as it forms
        const ang = it.angle + t * it.orbitSpeed;
        const r = it.radius + (1 - p) * 5.5;
        v.set(
          Math.cos(ang) * r,
          it.ySwirl + Math.sin(t * 0.6 + i) * 0.5,
          Math.sin(ang) * r
        );
        // orient the blade along its orbital tangent (the swirl streak)
        tangent.set(-Math.sin(ang), 0.18, Math.cos(ang)).normalize();
        q.setFromUnitVectors(UP, tangent);
        const s = it.scale * (0.6 + 0.4 * p);
        dummy.position.copy(v);
        dummy.quaternion.copy(q);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        continue;
      }

      // throne blades: staggered, eased arrival so they "swarm" into place
      const local = ease(Math.min(1, p * (0.6 + it.speed * 0.9)));
      v.lerpVectors(it.sp, it.tp, local);
      if (local < 1) {
        const swirl = (1 - local) * 0.6;
        v.x += Math.sin(t * it.speed + i) * swirl;
        v.y += Math.cos(t * it.speed * 0.8 + i) * swirl * 0.4;
      }
      q.slerpQuaternions(it.sq, it.tq, local);
      const s = it.scale * (0.5 + 0.5 * local);
      dummy.position.copy(v);
      dummy.quaternion.copy(q);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;

    // The camera REVOLVES around the throne (continuous turntable) and pushes
    // in as the blades assemble, matching the reference's orbiting shot.
    const orbitAngle = t * 0.2 + p * 1.5;
    const radius = 13.5 - p * 5.5;
    const height = 1.0 + p * 1.6 + Math.sin(t * 0.4) * 0.2;
    camera.position.set(
      Math.sin(orbitAngle) * radius,
      height,
      Math.cos(orbitAngle) * radius
    );
    camera.lookAt(0, 1.1, 0);
  });

  return (
    <instancedMesh ref={mesh} args={[geom, undefined, COUNT]}>
      <meshStandardMaterial
        color="#aeb6c2"
        metalness={0.96}
        roughness={0.34}
        envMapIntensity={0.6}
      />
    </instancedMesh>
  );
}

export default function ThroneSwords({
  progressRef,
}: {
  progressRef: RefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0.6, 13], fov: 46 }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 9, 6]} intensity={2.2} color="#ffe6bf" />
      {/* warm forge glow from below + cool steel rim */}
      <pointLight position={[0, -3, 4]} intensity={40} color="#ff7a2c" decay={2} />
      <pointLight position={[-6, 2, 2]} intensity={22} color="#7fb0ff" decay={2} />
      <pointLight position={[6, 4, -2]} intensity={18} color="#ffd9a0" decay={2} />
      <ThroneField progressRef={progressRef} />
    </Canvas>
  );
}
