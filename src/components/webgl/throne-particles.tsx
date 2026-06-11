"use client";

import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 6000;
const CW = 200;
const CH = 240;

/** Draw a stylized Iron Throne silhouette (white on black) for point sampling. */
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

  // crown of sword blades rising from the back
  for (let i = 0; i < 11; i++) {
    const x = 64 + i * 7.3;
    const top = 26 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 34;
    tri(x - 3.2, 78, x + 3.2, 78, x, top);
  }
  // angled side blades
  tri(58, 96, 46, 64, 66, 92);
  tri(142, 96, 154, 64, 134, 92);
  tri(54, 120, 40, 100, 64, 116);
  tri(146, 120, 160, 100, 136, 116);

  // armrests
  ctx.fillRect(54, 138, 16, 22);
  ctx.fillRect(130, 138, 16, 22);
  tri(54, 138, 70, 138, 62, 126);
  tri(130, 138, 146, 138, 138, 126);

  // seat
  ctx.fillRect(66, 150, 68, 18);

  // stepped pedestal
  ctx.beginPath();
  ctx.moveTo(62, 168);
  ctx.lineTo(138, 168);
  ctx.lineTo(126, 198);
  ctx.lineTo(74, 198);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(70, 198, 60, 10);
  ctx.fillRect(60, 208, 80, 10);
}

function buildBuffers() {
  const scattered = new Float32Array(COUNT * 3);
  const target = new Float32Array(COUNT * 3);

  // sample target points from the throne silhouette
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

  const SCALE = 4.6;
  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    if (samples.length) {
      const [px, py] = samples[(Math.random() * samples.length) | 0];
      target[i3] = ((px - CW / 2) / CH) * SCALE + (Math.random() - 0.5) * 0.02;
      target[i3 + 1] = ((CH / 2 - py) / CH) * SCALE + (Math.random() - 0.5) * 0.02;
      target[i3 + 2] = (Math.random() - 0.5) * 0.3;
    }
    const rr = 7 + Math.random() * 7;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    scattered[i3] = rr * Math.sin(ph) * Math.cos(th);
    scattered[i3 + 1] = rr * Math.sin(ph) * Math.sin(th);
    scattered[i3 + 2] = rr * Math.cos(ph);
  }
  return { scattered, target };
}

function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function ThroneField({ progressRef }: { progressRef: RefObject<number> }) {
  const points = useRef<THREE.Points>(null);
  const { scattered, target } = useMemo(buildBuffers, []);
  const positions = useMemo(() => scattered.slice(), [scattered]);

  useFrame(() => {
    const mesh = points.current;
    if (!mesh) return;
    const p = smoothstep(progressRef.current ?? 0);
    const arr = (mesh.geometry.attributes.position as THREE.BufferAttribute)
      .array as Float32Array;
    for (let i = 0; i < arr.length; i++) {
      const goal = scattered[i] + (target[i] - scattered[i]) * p;
      arr[i] += (goal - arr[i]) * 0.12;
    }
    (mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    mesh.rotation.y = Math.sin(Date.now() * 0.00018) * 0.2 * (1 - p);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        color="#e6c879"
        transparent
        opacity={0.92}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export default function ThroneParticles({
  progressRef,
}: {
  progressRef: RefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 9], fov: 50 }}
    >
      <ThroneField progressRef={progressRef} />
    </Canvas>
  );
}
