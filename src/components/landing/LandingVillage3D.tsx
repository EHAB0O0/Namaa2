import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export interface LandingMilestone {
  at: number;
  name: string;
  caption: string;
  riyal: number;
}

export const LANDING_MILESTONES: LandingMilestone[] = [
  { at: 0.0, name: 'البذرة', caption: 'أول ريال يزرع بداية الحلم', riyal: 0 },
  { at: 0.12, name: 'أول بيت', caption: 'النبتة تورق وأول الأكواخ تنبني', riyal: 150 },
  { at: 0.34, name: 'حيّ يتطوّر', caption: 'الأكواخ تتحوّل لبيوت نابضة بالحياة', riyal: 450 },
  { at: 0.56, name: 'سوق وطاحونة', caption: 'السوق ينتعش والطاحونة تدور بالإنجاز', riyal: 800 },
  { at: 0.80, name: 'المملكة', caption: 'القلعة الذهبية اكتملت بفضل الصبر!', riyal: 1250 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function springPop(t: number): number {
  const x = clamp(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c4 = (2 * Math.PI) / 3.4;
  return Math.pow(2, -9 * x) * Math.sin((x * 5.2 - 0.55) * c4) + 1;
}

function easeOutCubic(t: number): number {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

function applyGrow(
  obj: THREE.Object3D | undefined,
  p: number,
  p0: number,
  p1: number,
  baseY: number,
  sinkY = 0.65,
) {
  if (!obj) return;
  const raw = clamp((p - p0) / Math.max(0.001, p1 - p0));
  if (raw <= 0.001) {
    obj.visible = false;
    obj.scale.setScalar(0.0001);
    return;
  }
  obj.visible = true;
  const s = springPop(raw);
  const lift = easeOutCubic(raw);
  obj.scale.set(s, s, s);
  obj.position.y = baseY - (1 - lift) * sinkY;
}

function applyTier1Morph(
  obj: THREE.Object3D | undefined,
  p: number,
  in0: number,
  in1: number,
  out0: number,
  out1: number,
) {
  if (!obj) return;
  if (p <= in0 || p >= out1) {
    obj.visible = false;
    obj.scale.setScalar(0.0001);
    return;
  }
  obj.visible = true;
  if (p < out0) {
    const s = springPop(clamp((p - in0) / (in1 - in0)));
    obj.scale.set(s, s, s);
  } else {
    const shrink = 1 - easeOutCubic(clamp((p - out0) / (out1 - out0)));
    obj.scale.set(1 + (1 - shrink) * 0.14, Math.max(0.001, shrink), 1 + (1 - shrink) * 0.14);
  }
}

/** Draw crisp live Arabic Savings Billboard onto the 1024x664 HTML5 CanvasTexture (supports Day & Night!) */
function drawBillboardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  isNight: boolean,
) {
  const riyal = Math.round(clamp(p) * 1250);
  const current =
    [...LANDING_MILESTONES].reverse().find((m) => p >= m.at) ?? LANDING_MILESTONES[0];

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (isNight) {
    bgGrad.addColorStop(0, '#10213D');
    bgGrad.addColorStop(1, '#091529');
  } else {
    bgGrad.addColorStop(0, '#FFFDF7');
    bgGrad.addColorStop(1, '#F8EED8');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Header strip
  ctx.fillStyle = isNight ? '#071021' : '#13294B';
  ctx.fillRect(0, 0, w, 124);

  // Golden accent bar
  ctx.fillStyle = '#F4B63F';
  ctx.fillRect(0, 124, w, 10);

  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';

  ctx.font = '700 44px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  ctx.fillStyle = isNight ? '#DCE8FF' : '#F7E7C6';
  ctx.textAlign = 'right';
  ctx.fillText(isNight ? 'مدخرات القرية 🌙' : 'مدخرات القرية ☀️', w - 44, 64);

  ctx.font = '400 66px "Lalezar", "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = '#FFD15C';
  ctx.textAlign = 'left';
  ctx.fillText(`${riyal.toLocaleString('ar-SA')} ريال`, 44, 68);

  const roundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
    const rad = Math.min(r, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  };

  // Progress bar
  const barX = 48;
  const barY = 172;
  const barW = w - 96;
  const barH = 48;
  const barR = 24;

  roundRect(barX, barY, barW, barH, barR);
  ctx.fillStyle = isNight ? '#193055' : '#EFE0BE';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = isNight ? '#F4B63F' : '#13294B';
  ctx.stroke();

  const fillW = Math.max(0, (barW - 12) * clamp(p));
  if (fillW > 8) {
    const fGrad = ctx.createLinearGradient(barX + barW, barY, barX, barY);
    fGrad.addColorStop(0, '#F4B63F');
    fGrad.addColorStop(0.55, '#FFD973');
    fGrad.addColorStop(1, '#36B37E');
    roundRect(barX + barW - 6 - fillW, barY + 6, fillW, barH - 12, barR - 6);
    ctx.fillStyle = fGrad;
    ctx.fill();
  }

  ctx.font = '700 28px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  ctx.fillStyle = isNight ? '#6EE7B7' : '#2E7D5B';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.round(clamp(p) * 100)}٪`, barX + 6, barY + barH + 34);

  ctx.fillStyle = isNight ? '#F1F5F9' : '#13294B';
  ctx.textAlign = 'right';
  ctx.fillText(current.caption, w - 48, barY + barH + 34);

  // 5 Milestone Pills
  const pillY = 304;
  const pillGap = 16;
  const cols = LANDING_MILESTONES.length;
  const totalInnerW = w - 96;
  const pillW = (totalInnerW - pillGap * (cols - 1)) / cols;
  const pillH = 228;

  LANDING_MILESTONES.forEach((m, idx) => {
    const reached = p >= m.at - 0.005;
    const isCurrent = m === current;
    const px = w - 48 - (idx + 1) * pillW - idx * pillGap;

    roundRect(px, pillY, pillW, pillH, 24);
    if (isNight) {
      ctx.fillStyle = isCurrent ? '#1D3E6E' : reached ? '#13373A' : '#13223B';
      ctx.strokeStyle = isCurrent ? '#F4B63F' : reached ? '#36B37E' : '#2E466E';
    } else {
      ctx.fillStyle = isCurrent ? '#CDEBF5' : reached ? '#E5F5EC' : '#F3ECD9';
      ctx.strokeStyle = isCurrent ? '#13294B' : reached ? '#2E7D5B' : '#B9AE96';
    }
    ctx.fill();
    ctx.lineWidth = isCurrent ? 7 : 4;
    ctx.stroke();

    const cx = px + pillW / 2;
    const cy = pillY + 66;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = reached ? (isCurrent ? '#F4B63F' : '#2E7D5B') : isNight ? '#0B172B' : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = isNight ? '#F4B63F' : '#13294B';
    ctx.stroke();

    ctx.font = '700 32px "IBM Plex Sans Arabic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = reached ? (isCurrent ? '#13294B' : '#FFFFFF') : isNight ? '#6E85A8' : '#8C8575';
    ctx.fillText(reached ? '✓' : `${idx + 1}`, cx, cy + 2);

    ctx.font = '400 35px "Lalezar", "IBM Plex Sans Arabic", sans-serif';
    ctx.fillStyle = reached ? (isNight ? '#FFFFFF' : '#13294B') : isNight ? '#6E85A8' : '#736C5E';
    ctx.fillText(m.name, cx, pillY + 144);

    ctx.font = '700 24px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillStyle = reached ? (isNight ? '#6EE7B7' : '#2E7D5B') : isNight ? '#5C7294' : '#857E6F';
    ctx.fillText(`${m.riyal.toLocaleString('ar-SA')} ﷼`, cx, pillY + 190);
  });

  roundRect(48, 560, w - 96, 68, 18);
  ctx.fillStyle = isNight ? '#F4B63F' : '#13294B';
  ctx.fill();
  ctx.font = '700 28px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = isNight ? '#13294B' : '#FFFDF7';
  ctx.textAlign = 'center';
  ctx.fillText(
    p < 0.92 ? '↓ مرّر للأسفل وشاهد القرية تنمو وتتحوّل لمملكة ↓' : '★ اكتملت مملكة نماء — ابدأ تجربتك الآن ★',
    w / 2,
    595,
  );

  ctx.restore();
}

/** Custom stylized cartoon gradient sky dome smoothly morphing between Day (Dawn->Noon) AND Magical Night! */
function StorybookSky({
  progressRef,
  nightFactorRef,
}: {
  progressRef: React.MutableRefObject<number>;
  nightFactorRef: React.MutableRefObject<number>;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#5E84B5') },
      uMidColor: { value: new THREE.Color('#F2B89B') },
      uBotColor: { value: new THREE.Color('#FDE2C8') },
      uSunDir: { value: new THREE.Vector3(0.0, 0.25, -1.0).normalize() },
      uSunColor: { value: new THREE.Color('#FFD97D') },
      uSunIntensity: { value: 0.65 },
    }),
    [],
  );

  const dawnTop = useMemo(() => new THREE.Color('#647EA8'), []);
  const dawnMid = useMemo(() => new THREE.Color('#F3B496'), []);
  const dawnBot = useMemo(() => new THREE.Color('#FDE2C8'), []);

  const mornTop = useMemo(() => new THREE.Color('#4EA6DC'), []);
  const mornMid = useMemo(() => new THREE.Color('#9AD9F0'), []);
  const mornBot = useMemo(() => new THREE.Color('#FCEBCE'), []);

  const noonTop = useMemo(() => new THREE.Color('#3490D2'), []);
  const noonMid = useMemo(() => new THREE.Color('#8FD0EA'), []);
  const noonBot = useMemo(() => new THREE.Color('#E2F6FC'), []);

  const nightTop = useMemo(() => new THREE.Color('#050B18'), []);
  const nightMid = useMemo(() => new THREE.Color('#102042'), []);
  const nightBot = useMemo(() => new THREE.Color('#223764'), []);

  const sunColDay = useMemo(() => new THREE.Color('#FFD97D'), []);
  const moonColNight = useMemo(() => new THREE.Color('#AFCBFF'), []);

  const tmpTop = useMemo(() => new THREE.Color(), []);
  const tmpMid = useMemo(() => new THREE.Color(), []);
  const tmpBot = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const p = clamp(progressRef.current);
    const nf = clamp(nightFactorRef.current);

    if (p < 0.45) {
      const k = p / 0.45;
      tmpTop.lerpColors(dawnTop, mornTop, k);
      tmpMid.lerpColors(dawnMid, mornMid, k);
      tmpBot.lerpColors(dawnBot, mornBot, k);
    } else {
      const k = (p - 0.45) / 0.55;
      tmpTop.lerpColors(mornTop, noonTop, k);
      tmpMid.lerpColors(mornMid, noonMid, k);
      tmpBot.lerpColors(mornBot, noonBot, k);
    }

    // Blend smoothly toward rich starry midnight sky when Night Mode is active
    tmpTop.lerp(nightTop, nf);
    tmpMid.lerp(nightMid, nf);
    tmpBot.lerp(nightBot, nf);

    mat.uniforms.uTopColor.value.copy(tmpTop);
    mat.uniforms.uMidColor.value.copy(tmpMid);
    mat.uniforms.uBotColor.value.copy(tmpBot);

    const celX = THREE.MathUtils.lerp(-1.2, 3.5, p);
    const celY = THREE.MathUtils.lerp(2.2, 7.8, easeOutCubic(p));
    mat.uniforms.uSunDir.value.set(celX, celY, -14.8).normalize();
    mat.uniforms.uSunColor.value.lerpColors(sunColDay, moonColNight, nf);
    mat.uniforms.uSunIntensity.value = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.85, 0.55, p),
      0.55,
      nf,
    );
  });

  return (
    <mesh scale={[-1, 1, 1]} frustumCulled={false}>
      <sphereGeometry args={[75, 32, 20]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `}
        fragmentShader={`
          uniform vec3 uTopColor;
          uniform vec3 uMidColor;
          uniform vec3 uBotColor;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform float uSunIntensity;
          varying vec3 vWorldDir;
          void main() {
            vec3 d = normalize(vWorldDir);
            float h = clamp(d.y * 1.45 + 0.12, 0.0, 1.0);
            vec3 col = mix(uBotColor, uMidColor, smoothstep(0.0, 0.38, h));
            col = mix(col, uTopColor, smoothstep(0.32, 0.92, h));
            float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
            float halo = pow(sunDot, 10.0) * uSunIntensity * 0.65 + pow(sunDot, 44.0) * 0.45;
            col += uSunColor * halo;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/** Twinkling 3D Starfield + Shooting Stars (fog={false} so they shine crisply in Night Mode!) */
function NightStarsAndMeteors({ nightFactorRef }: { nightFactorRef: React.MutableRefObject<number> }) {
  const starCount = 320;
  const starRef = useRef<THREE.InstancedMesh>(null);
  const meteorRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stars = useMemo(
    () =>
      Array.from({ length: starCount }, (_, i) => {
        // Spread evenly across the visible upper sky arc facing camera (-Z)
        const azimuth = (((i * 137.508) % 140) - 70) * (Math.PI / 180);
        const elev = (6 + ((i * 31.7) % 44)) * (Math.PI / 180);
        const r = 42 + (i % 7) * 2.5;
        return {
          x: Math.sin(azimuth) * Math.cos(elev) * r,
          y: 3.5 + Math.sin(elev) * r * 0.78,
          z: -Math.cos(azimuth) * Math.cos(elev) * r - 4,
          size: 0.14 + ((i * 17) % 10) * 0.032,
          phase: i * 1.37,
          speed: 1.5 + (i % 6) * 0.45,
        };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const inst = starRef.current;
    const nf = clamp(nightFactorRef.current);
    const t = clock.getElapsedTime();

    if (inst) {
      inst.visible = nf > 0.02;
      if (inst.visible) {
        for (let i = 0; i < starCount; i++) {
          const s = stars[i];
          const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, 0, t * 0.25 + s.phase);
          dummy.scale.setScalar(Math.max(0.0001, s.size * twinkle * nf));
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
    }

    if (meteorRef.current) {
      const cycle = t % 5.5;
      const active = nf > 0.35 && cycle < 1.1;
      meteorRef.current.visible = active;
      if (active) {
        const k = cycle / 1.1;
        meteorRef.current.position.set(
          THREE.MathUtils.lerp(18, -14, k),
          THREE.MathUtils.lerp(15, 8.5, k),
          -24,
        );
        const fade = Math.sin(k * Math.PI) * nf;
        meteorRef.current.scale.set(2.4 * fade, 0.11 * fade, 0.11 * fade);
      }
    }
  });

  return (
    <>
      <instancedMesh ref={starRef} args={[undefined, undefined, starCount]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFF7D6" fog={false} toneMapped={false} />
      </instancedMesh>
      <mesh ref={meteorRef} rotation={[0, 0, 0.22]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#E6F3FF" fog={false} toneMapped={false} />
      </mesh>
    </>
  );
}

/** Golden Sparkles in Day Mode -> Glowing Emerald-Gold Fireflies in Night Mode! */
function AmbientMagicParticles({
  progressRef,
  nightFactorRef,
}: {
  progressRef: React.MutableRefObject<number>;
  nightFactorRef: React.MutableRefObject<number>;
}) {
  const count = 48;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const cDay = useMemo(() => new THREE.Color('#FFD86B'), []);
  const cNight = useMemo(() => new THREE.Color('#ECFF82'), []);
  const eDay = useMemo(() => new THREE.Color('#FFB72B'), []);
  const eNight = useMemo(() => new THREE.Color('#D4FF66'), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 73.13) % 18) - 9,
        z: ((i * 41.7) % 10) - 4.5,
        yBase: 0.7 + ((i * 19.3) % 4.4),
        speed: 0.32 + ((i * 11.7) % 0.55),
        phase: (i * 2.17) % (Math.PI * 2),
        size: 0.08 + ((i * 5.3) % 0.09),
      })),
    [],
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = clock.getElapsedTime();
    const p = clamp(progressRef.current);
    const nf = clamp(nightFactorRef.current);
    const activeFactor = Math.max(nf * 0.95, clamp((p - 0.05) / 0.35));

    if (matRef.current) {
      matRef.current.color.lerpColors(cDay, cNight, nf);
      matRef.current.emissive.lerpColors(eDay, eNight, nf);
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.6, 3.6, nf);
    }

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const cycle = ((t * s.speed + s.phase) % 5.5) / 5.5;
      const y = s.yBase + (nf > 0.5 ? Math.sin(t * 1.6 + s.phase) * 0.75 : cycle * 4.0);
      const fade = (nf > 0.5 ? 0.55 + 0.45 * Math.sin(t * 3.1 + s.phase) : Math.sin(cycle * Math.PI)) * activeFactor;
      const sc = Math.max(0.0001, s.size * fade * (0.65 + 0.5 * p + nf * 0.55));
      dummy.position.set(
        s.x + Math.sin(t * (0.8 + nf * 0.4) + s.phase) * (0.35 + nf * 0.35),
        y,
        s.z + Math.cos(t * 0.7 + s.phase) * 0.3,
      );
      dummy.rotation.set(t * 0.8 + s.phase, t * 1.4, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        ref={matRef}
        color="#FFD86B"
        emissive="#FFB72B"
        emissiveIntensity={1.8}
        roughness={0.2}
        metalness={0.4}
        fog={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** Cozy rising cartoon chimney smoke puffs from the village cottages! */
function ChimneySmoke({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const count = 15;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  // Chimney world coordinates matching HousePlot 1, 2, 3 (Blender X,Y,Z -> Three X,Z,-Y)
  const origins = useMemo(
    () => [
      new THREE.Vector3(-1.8, 2.35, 0.1),
      new THREE.Vector3(2.8, 2.7, 0.5),
      new THREE.Vector3(4.9, 2.65, 2.3),
    ],
    [],
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const p = clamp(progressRef.current);
    const active = clamp((p - 0.38) / 0.14);
    inst.visible = active > 0.01;
    if (!inst.visible) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const origin = origins[i % origins.length];
      const slot = Math.floor(i / origins.length);
      const cycle = ((t * 0.42 + slot * 0.2) % 1.0);
      const y = origin.y + cycle * 1.65;
      const x = origin.x + Math.sin(t + i) * 0.12 + cycle * 0.22;
      const sc = Math.sin(cycle * Math.PI) * (0.14 + cycle * 0.22) * active;
      dummy.position.set(x, y, origin.z);
      dummy.scale.setScalar(Math.max(0.0001, sc));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#FFF9EE" transparent opacity={0.62} roughness={0.95} />
    </instancedMesh>
  );
}

/** Shimmering stylized water-light sparkles gliding gently along the curved river & foreground lagoon! */
function RiverSparkles({ nightFactorRef }: { nightFactorRef: React.MutableRefObject<number> }) {
  const count = 36;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const cDay = useMemo(() => new THREE.Color('#FFFFFF'), []);
  const cNight = useMemo(() => new THREE.Color('#C4ECFF'), []);

  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        u: i / count,
        lane: ((i * 7) % 5 - 2) * 0.36,
        speed: 0.045 + (i % 4) * 0.012,
        len: 0.42 + (i % 3) * 0.18,
        phase: i * 1.43,
        foreground: i >= 26,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = clock.getElapsedTime();
    const nf = clamp(nightFactorRef.current);

    if (matRef.current) {
      matRef.current.color.lerpColors(cDay, cNight, nf);
      matRef.current.opacity = THREE.MathUtils.lerp(0.92, 0.80, nf);
    }

    for (let i = 0; i < count; i++) {
      const s = sparks[i];
      const u = (s.u + t * s.speed) % 1;
      let rx: number;
      let rz: number;
      let rotZ: number;
      if (s.foreground) {
        // Extended foreground river lagoon (Three.js Z: 8..22, curving gently along X: -6..-8.5)
        rz = THREE.MathUtils.lerp(8.2, 22.0, u);
        rx = -5.8 - Math.sin(u * 2.0) * 2.0 + s.lane * 1.4;
        rotZ = -0.35;
      } else {
        // Main valley river (Three.js X: -10.2..3.0, Z: 2.3..6.8)
        rx = THREE.MathUtils.lerp(-10.2, 3.0, u);
        rz = 4.65 + Math.sin(u * Math.PI * 1.35 + 0.4) * 1.15 + s.lane;
        rotZ = Math.cos(u * Math.PI * 1.35 + 0.4) * 0.28;
      }
      const pulse = Math.sin(u * Math.PI) * (0.62 + 0.38 * Math.sin(t * 3.6 + s.phase));
      dummy.position.set(rx, -0.155, rz);
      dummy.rotation.set(-Math.PI / 2, 0, rotZ);
      dummy.scale.set(Math.max(0.0001, s.len * pulse), Math.max(0.0001, 0.085 * pulse), 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={matRef} color="#FFFFFF" transparent opacity={0.92} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}

/** Main animated Blender Diorama controller with Day/Night & Interactive Camera Orbit */
function DioramaContent({
  targetProgressRef,
  isNight,
  hoverRef,
  dragOrbitRef,
}: {
  targetProgressRef: React.MutableRefObject<number>;
  isNight: boolean;
  hoverRef: React.MutableRefObject<{ x: number; y: number }>;
  dragOrbitRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
}) {
  const gltf = useGLTF('/models/namaa_village.glb?v=5');
  const { camera, size, scene: threeScene } = useThree();

  const smoothPRef = useRef(0);
  const nightFactorRef = useRef(isNight ? 1 : 0);
  const isNightTargetRef = useRef(isNight);
  const lastDrawKeyRef = useRef('');

  useEffect(() => {
    isNightTargetRef.current = isNight;
  }, [isNight]);

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const nightLightCastleRef = useRef<THREE.PointLight>(null);
  const nightLightPlazaRef = useRef<THREE.PointLight>(null);
  const nightLightMarketRef = useRef<THREE.PointLight>(null);
  const nightLightBillboardRef = useRef<THREE.PointLight>(null);
  const nightLightWindmillRef = useRef<THREE.PointLight>(null);
  const nightLightBridgeRef = useRef<THREE.PointLight>(null);

  const tmpCamPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLookAt = useMemo(() => new THREE.Vector3(), []);
  const cSunDawn = useMemo(() => new THREE.Color('#FF9E5E'), []);
  const cSunNoon = useMemo(() => new THREE.Color('#FFF8E7'), []);
  const cMoonLight = useMemo(() => new THREE.Color('#8FB8FF'), []);
  const cHemiSkyDawn = useMemo(() => new THREE.Color('#F8B899'), []);
  const cHemiSkyNoon = useMemo(() => new THREE.Color('#BFE9FA'), []);
  const cHemiSkyNight = useMemo(() => new THREE.Color('#2E4A84'), []);
  const cHemiGndDawn = useMemo(() => new THREE.Color('#2E6648'), []);
  const cHemiGndNoon = useMemo(() => new THREE.Color('#479A6B'), []);
  const cHemiGndNight = useMemo(() => new THREE.Color('#0E1E33'), []);
  const cFogDawn = useMemo(() => new THREE.Color('#FADAC2'), []);
  const cFogNoon = useMemo(() => new THREE.Color('#D3EFFA'), []);
  const cFogNight = useMemo(() => new THREE.Color('#132347'), []);
  const tmpCol = useMemo(() => new THREE.Color(), []);

  const { billboardCanvas, billboardTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 664;
    const tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return { billboardCanvas: canvas, billboardTexture: tex };
  }, []);

  const { rootScene, nodes, baseY, cloudBaseX, glowMaterials, cloudMaterials, screenMat } = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    const map: Record<string, THREE.Object3D> = {};
    const yMap: Record<string, number> = {};
    const cX: Record<string, number> = {};
    const glows: THREE.MeshStandardMaterial[] = [];
    const clouds: THREE.MeshStandardMaterial[] = [];
    let bbScreenMat: THREE.MeshStandardMaterial | null = null;

    cloned.traverse((obj) => {
      if (obj.name) {
        map[obj.name] = obj;
        yMap[obj.name] = obj.position.y;
        if (obj.name.startsWith('Cloud_')) {
          cX[obj.name] = obj.position.x;
        }
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const isSkyProp =
          mesh.name.startsWith('Cloud_') ||
          mesh.name.startsWith('Sun_') ||
          mesh.name.startsWith('Moon_') ||
          mesh.name === 'Billboard_Screen';
        mesh.castShadow = !isSkyProp && mesh.name !== 'River_Water' && mesh.name !== 'Foreground_Lagoon_Water';
        mesh.receiveShadow = !isSkyProp;

        if (mesh.name === 'Billboard_Screen') {
          bbScreenMat = new THREE.MeshStandardMaterial({
            map: billboardTexture,
            emissiveMap: billboardTexture,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveIntensity: 0.42,
            roughness: 0.96,
            metalness: 0.0,
          });
          mesh.material = bbScreenMat;
        } else {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const sm = m as THREE.MeshStandardMaterial;
            if (!sm || !sm.name) return;
            if (sm.name === 'M_WindowGlow' || sm.name === 'M_LanternFire') {
              if (!glows.includes(sm)) glows.push(sm);
            }
            if (sm.name === 'M_Cloud') {
              if (!clouds.includes(sm)) clouds.push(sm);
            }
          });
        }
      }
    });

    return {
      rootScene: cloned,
      nodes: map,
      baseY: yMap,
      cloudBaseX: cX,
      glowMaterials: glows,
      cloudMaterials: clouds,
      screenMat: bbScreenMat as THREE.MeshStandardMaterial | null,
    };
  }, [gltf.scene, billboardTexture]);

  useEffect(() => {
    const ctx = billboardCanvas.getContext('2d');
    if (ctx) {
      drawBillboardCanvas(ctx, billboardCanvas.width, billboardCanvas.height, smoothPRef.current, isNight);
      billboardTexture.needsUpdate = true;
    }
    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        const c = billboardCanvas.getContext('2d');
        if (c) {
          drawBillboardCanvas(c, billboardCanvas.width, billboardCanvas.height, smoothPRef.current, isNightTargetRef.current);
          billboardTexture.needsUpdate = true;
        }
      });
    }
    return () => {
      alive = false;
    };
  }, [billboardCanvas, billboardTexture, isNight]);

  useEffect(() => {
    return () => {
      billboardTexture.dispose();
    };
  }, [billboardTexture]);

  useEffect(() => {
    const fog = new THREE.Fog('#FADAC2', 26, 68);
    threeScene.fog = fog;
    (fogRef as React.MutableRefObject<THREE.Fog | null>).current = fog;
    return () => {
      threeScene.fog = null;
    };
  }, [threeScene]);

  const cCloudDay = useMemo(() => new THREE.Color('#FFFFFF'), []);
  const cCloudNight = useMemo(() => new THREE.Color('#3B5482'), []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    const targetP = clamp(targetProgressRef.current);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

    // Smooth Day <-> Night transition factor (0 = Day, 1 = Night)
    const targetNight = isNightTargetRef.current ? 1 : 0;
    nightFactorRef.current = THREE.MathUtils.damp(nightFactorRef.current, targetNight, 4.2, delta);
    const nf = nightFactorRef.current;

    // 1. Redraw 3D Mountain Billboard CanvasTexture when progress or theme changes
    const bucket = Math.round(p * 250);
    const drawKey = `${bucket}-${nf > 0.5 ? 'N' : 'D'}`;
    if (drawKey !== lastDrawKeyRef.current) {
      lastDrawKeyRef.current = drawKey;
      const ctx = billboardCanvas.getContext('2d');
      if (ctx) {
        drawBillboardCanvas(ctx, billboardCanvas.width, billboardCanvas.height, p, nf > 0.5);
        billboardTexture.needsUpdate = true;
      }
    }

    // 2. Celestial Arc: Sun_Coin in Day Mode <-> Sculpted 3D Moon_Crescent in Night Mode!
    const celX = THREE.MathUtils.lerp(-1.4, 3.5, p);
    const celY = THREE.MathUtils.lerp(2.2, 7.8, easeOutCubic(p));

    const sunCoin = nodes['Sun_Coin'];
    if (sunCoin) {
      const sunVis = 1 - clamp(nf * 1.4);
      sunCoin.visible = sunVis > 0.01;
      sunCoin.position.set(celX, celY - nf * 5.2, -14.8);
      sunCoin.scale.setScalar(Math.max(0.0001, sunVis));
      sunCoin.rotation.y = Math.sin(t * 0.65) * 0.08;
    }
    const sunRays = nodes['Sun_Rays'];
    if (sunRays) {
      sunRays.rotation.z = t * 0.22;
      sunRays.scale.setScalar(1 + Math.sin(t * 2.2) * 0.035);
    }

    const moonCrescent = nodes['Moon_Crescent'];
    if (moonCrescent) {
      const moonVis = clamp((nf - 0.15) / 0.85);
      moonCrescent.visible = moonVis > 0.01;
      const moonX = THREE.MathUtils.lerp(-0.6, 5.4, p);
      const moonY = THREE.MathUtils.lerp(2.4, 8.1, easeOutCubic(p));
      moonCrescent.position.set(moonX, moonY - (1 - moonVis) * 5.0, -14.8);
      moonCrescent.scale.setScalar(Math.max(0.0001, moonVis * 1.04));
      moonCrescent.rotation.z = Math.sin(t * 0.7) * 0.05;
    }
    const moonStars = nodes['Moon_Stars'];
    if (moonStars) {
      moonStars.scale.setScalar(0.92 + Math.sin(t * 2.8) * 0.12);
    }

    // 3. Dynamic Day/Night Lighting, Shadows, Fog, Cloud Tint & Glowing Windows/Lanterns
    if (sunLightRef.current) {
      const lx = THREE.MathUtils.lerp(-4.0, 9.0, p);
      const ly = THREE.MathUtils.lerp(4.5, 16.5, p);
      const lz = THREE.MathUtils.lerp(-10.0, 9.5, p);
      sunLightRef.current.position.set(lx, ly, lz);
      tmpCol.lerpColors(cSunDawn, cSunNoon, clamp(p * 1.35)).lerp(cMoonLight, nf);
      sunLightRef.current.color.copy(tmpCol);
      const dayIntensity = THREE.MathUtils.lerp(1.65, 2.95, clamp(p * 1.3));
      sunLightRef.current.intensity = THREE.MathUtils.lerp(dayIntensity, 1.05, nf);
    }
    if (hemiLightRef.current) {
      tmpCol.lerpColors(cHemiSkyDawn, cHemiSkyNoon, clamp(p * 1.4)).lerp(cHemiSkyNight, nf);
      hemiLightRef.current.color.copy(tmpCol);
      tmpCol.lerpColors(cHemiGndDawn, cHemiGndNoon, clamp(p * 1.3)).lerp(cHemiGndNight, nf);
      hemiLightRef.current.groundColor.copy(tmpCol);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.85, 1.35, p),
        0.55,
        nf,
      );
    }
    if (fogRef.current) {
      tmpCol.lerpColors(cFogDawn, cFogNoon, clamp(p * 1.4)).lerp(cFogNight, nf);
      fogRef.current.color.copy(tmpCol);
    }

    // Cozy village night warm point lights flare up smoothly in Night Mode!
    const lanternFlicker = 1 + Math.sin(t * 5.2) * 0.05;
    if (nightLightCastleRef.current) nightLightCastleRef.current.intensity = nf * 18 * clamp((p - 0.65) / 0.25) * lanternFlicker;
    if (nightLightPlazaRef.current) nightLightPlazaRef.current.intensity = nf * 14 * lanternFlicker;
    if (nightLightMarketRef.current) nightLightMarketRef.current.intensity = nf * 13 * clamp((p - 0.42) / 0.2) * lanternFlicker;
    if (nightLightBillboardRef.current) nightLightBillboardRef.current.intensity = nf * 7.5;
    if (nightLightWindmillRef.current) nightLightWindmillRef.current.intensity = nf * 16 * clamp((p - 0.5) / 0.2) * lanternFlicker;
    if (nightLightBridgeRef.current) nightLightBridgeRef.current.intensity = nf * 12 * lanternFlicker;

    // Self-illuminated matte billboard screen glows evenly in Night Mode with zero glare!
    if (screenMat) {
      screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.38, 0.85, nf);
    }

    // Boost window & lantern glow at Night, tint clouds dusk-blue at Night
    for (const gm of glowMaterials) {
      gm.emissiveIntensity = THREE.MathUtils.lerp(1.0, 3.2, nf);
    }
    for (const cm of cloudMaterials) {
      cm.color.lerpColors(cCloudDay, cCloudNight, nf);
      cm.emissiveIntensity = THREE.MathUtils.lerp(0.18, 0.02, nf);
    }

    // 4. Hero Growing Sprout
    applyGrow(nodes['Sprout_Stage1'], p, 0.015, 0.16, baseY['Sprout_Stage1'] ?? 0, 0.25);
    applyGrow(nodes['Sprout_Stage2'], p, 0.14, 0.32, baseY['Sprout_Stage2'] ?? 0, 0.35);
    applyGrow(nodes['Sprout_Flowers'], p, 0.18, 0.38, baseY['Sprout_Flowers'] ?? 0, 0.18);
    if (nodes['Sprout_Stage2'] && nodes['Sprout_Stage2'].visible) {
      nodes['Sprout_Stage2'].rotation.z = Math.sin(t * 2.0) * 0.04;
    }

    // 5. Lush Nature Waves
    [0.06, 0.11, 0.18, 0.28, 0.35, 0.44, 0.52].forEach((st, i) => {
      const name = `Palm_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.14, baseY[name] ?? 0, 0.7);
      if (nodes[name] && nodes[name].visible) {
        nodes[name].rotation.z = Math.sin(t * 1.4 + i * 1.1) * 0.03;
      }
    });
    [0.10, 0.16, 0.24, 0.32, 0.08, 0.13].forEach((st, i) => {
      const name = `Tree_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.14, baseY[name] ?? 0, 0.5);
    });
    [0.04, 0.07, 0.15, 0.20, 0.27, 0.33, 0.40, 0.46].forEach((st, i) => {
      const name = `Bush_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.12, baseY[name] ?? 0, 0.25);
    });

    // 6. Evolving 3-Tier Houses
    [
      { t1In: [0.08, 0.18], t1Out: [0.26, 0.32], t2: [0.27, 0.40], t3: [0.56, 0.68] },
      { t1In: [0.12, 0.22], t1Out: [0.30, 0.36], t2: [0.31, 0.44], t3: [0.60, 0.72] },
      { t1In: [0.16, 0.26], t1Out: [0.34, 0.40], t2: [0.35, 0.48], t3: [0.64, 0.75] },
      { t1In: [0.20, 0.30], t1Out: [0.38, 0.44], t2: [0.39, 0.52], t3: [0.67, 0.78] },
      { t1In: [0.24, 0.34], t1Out: [0.42, 0.48], t2: [0.43, 0.56], t3: [0.70, 0.81] },
    ].forEach((ht, idx) => {
      const i = idx + 1;
      applyTier1Morph(nodes[`HousePlot_${i}_Tier1`], p, ht.t1In[0], ht.t1In[1], ht.t1Out[0], ht.t1Out[1]);
      applyGrow(nodes[`HousePlot_${i}_Tier2`], p, ht.t2[0], ht.t2[1], baseY[`HousePlot_${i}_Tier2`] ?? 0, 0.55);
      applyGrow(nodes[`HousePlot_${i}_Tier3`], p, ht.t3[0], ht.t3[1], baseY[`HousePlot_${i}_Tier3`] ?? 0, 0.35);
    });

    // 7. Landmarks & Village Props
    applyGrow(nodes['Village_Signpost'], p, 0.05, 0.16, baseY['Village_Signpost'] ?? 0, 0.35);
    applyGrow(nodes['Stage_Fountain'], p, 0.36, 0.50, baseY['Stage_Fountain'] ?? 0, 0.5);
    applyGrow(nodes['Stage_Market'], p, 0.44, 0.60, baseY['Stage_Market'] ?? 0, 0.8);
    applyGrow(nodes['Stage_LampPosts'], p, 0.48, 0.64, baseY['Stage_LampPosts'] ?? 0, 0.45);
    applyGrow(nodes['Stage_Windmill'], p, 0.52, 0.68, baseY['Stage_Windmill'] ?? 0, 1.0);
    applyGrow(nodes['Stage_Wall'], p, 0.64, 0.78, baseY['Stage_Wall'] ?? 0, 0.9);
    applyGrow(nodes['Stage_Castle'], p, 0.74, 0.94, baseY['Stage_Castle'] ?? 0, 1.4);

    // Living animations: windmill blades, waving flag, gentle rocking sailboat, drifting clouds!
    const blades = nodes['Windmill_Blades'];
    if (blades) blades.rotation.z -= delta * (1.2 + p * 0.6);

    const flag = nodes['Castle_Flag'];
    if (flag) flag.rotation.y = Math.sin(t * 3.4) * 0.18;

    const boat = nodes['River_Boat'];
    if (boat) {
      boat.position.y = (baseY['River_Boat'] ?? -0.16) + Math.sin(t * 2.1) * 0.045;
      boat.rotation.z = Math.sin(t * 1.6) * 0.05;
      boat.rotation.x = Math.cos(t * 1.9) * 0.035;
    }

    for (let c = 1; c <= 4; c++) {
      const name = `Cloud_${c}`;
      const cloud = nodes[name];
      if (cloud && cloudBaseX[name] !== undefined) {
        cloud.position.x = cloudBaseX[name] + Math.sin(t * (0.14 + c * 0.03) + c * 1.7) * 1.15;
      }
    }

    const bb = nodes['Billboard_Mountain'];
    if (bb) {
      bb.position.y = (baseY['Billboard_Mountain'] ?? 5.45) + Math.sin(t * 1.3) * 0.045;
    }

    // 8. Interactive Free-Orbit Camera (Responsive Portrait & Desktop Framing + Hover Parallax + Click-Drag Orbit!)
    const aspect = size.width / Math.max(1, size.height);
    const portraitFactor = clamp((0.88 - aspect) / 0.42);
    const isNarrow = aspect < 0.95;

    // Dynamically widen vertical FOV on narrow portrait phones so 100% of Billboard + Village + Windmill fit cleanly!
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const persp = camera as THREE.PerspectiveCamera;
      const targetFov = THREE.MathUtils.lerp(36, 56, portraitFactor);
      if (Math.abs(persp.fov - targetFov) > 0.05) {
        persp.fov = THREE.MathUtils.damp(persp.fov, targetFov, 8, delta);
        persp.updateProjectionMatrix();
      }
    }

    // Keep fog crisp when portrait camera pulls further back to frame full diorama width
    if (fogRef.current) {
      fogRef.current.near = THREE.MathUtils.lerp(26, 50, portraitFactor);
      fogRef.current.far = THREE.MathUtils.lerp(68, 126, portraitFactor);
    }

    const desktopDist = THREE.MathUtils.lerp(20.8, 24.8, p);
    const portraitDist = THREE.MathUtils.lerp(38.0, 44.5, p);
    const baseDist = THREE.MathUtils.lerp(desktopDist, portraitDist, portraitFactor);

    // Gentle forward zoom into the valley near end of 3D stage WITHOUT pushing the castle flag behind the navbar!
    const diveT = easeOutCubic(clamp((p - 0.90) / 0.10));
    const dist = baseDist - diveT * (isNarrow ? 2.2 : 1.5);

    const pivotX = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(-0.65, -0.35, p),
      THREE.MathUtils.lerp(-0.05, 0.18, p),
      portraitFactor,
    );
    // On mobile portrait at y=0, lift pivot gently so diorama sits clearly below top hero card, then settle smoothly!
    const heroClearShift = (1 - clamp(p / 0.18)) * 0.95 * portraitFactor;
    const pivotY = THREE.MathUtils.lerp(3.15, 4.65, p) + diveT * 0.25 + heroClearShift;
    const pivotZ = -1.8;

    // Combine smooth mouse hover yaw/pitch + click-drag yaw/pitch (clamped safely so scene never breaks!)
    const totalYaw =
      dragOrbitRef.current.yaw +
      hoverRef.current.x * (isNarrow ? 0.04 : 0.14);
    const baseElev = THREE.MathUtils.lerp(0.14, 0.165, p);
    const totalPitch = clamp(
      baseElev + dragOrbitRef.current.pitch + hoverRef.current.y * (isNarrow ? 0.02 : 0.06),
      0.04,
      0.42,
    );

    const horiz = Math.cos(totalPitch) * dist;
    tmpCamPos.set(
      pivotX + Math.sin(totalYaw) * horiz,
      pivotY + Math.sin(totalPitch) * dist + 0.55,
      pivotZ + Math.cos(totalYaw) * horiz,
    );
    camera.position.lerp(tmpCamPos, 1 - Math.exp(-6.5 * delta));
    tmpLookAt.set(pivotX, pivotY, pivotZ);
    camera.lookAt(tmpLookAt);
  });

  return (
    <>
      <StorybookSky progressRef={smoothPRef} nightFactorRef={nightFactorRef} />
      <NightStarsAndMeteors nightFactorRef={nightFactorRef} />
      <hemisphereLight ref={hemiLightRef} args={['#F8B899', '#2E6648', 1.0]} />
      <directionalLight
        ref={sunLightRef}
        position={[-4, 6, -8]}
        intensity={2.2}
        color="#FFAF6B"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, 8, 12]} intensity={0.42} color="#CDEBF5" />

      {/* Warm Night Village Illumination Pools (fade in smoothly when Night Mode is active!) */}
      <pointLight ref={nightLightCastleRef} position={[0, 4.4, -3.2]} color="#FFBE55" intensity={0} distance={15} decay={1.6} />
      <pointLight ref={nightLightPlazaRef} position={[0, 2.2, 1.2]} color="#FFB94E" intensity={0} distance={14} decay={1.6} />
      <pointLight ref={nightLightMarketRef} position={[-4.2, 2.4, 1.8]} color="#FFA942" intensity={0} distance={11} decay={1.6} />
      <pointLight ref={nightLightBillboardRef} position={[-6.4, 7.6, 0.8]} color="#FFE6B5" intensity={0} distance={10} decay={1.6} />
      <pointLight ref={nightLightWindmillRef} position={[7.0, 3.6, 1.4]} color="#FFBD59" intensity={0} distance={14} decay={1.5} />
      <pointLight ref={nightLightBridgeRef} position={[-3.2, 1.5, 4.4]} color="#FFB957" intensity={0} distance={11} decay={1.6} />

      <primitive object={rootScene} />
      <RiverSparkles nightFactorRef={nightFactorRef} />
      <AmbientMagicParticles progressRef={smoothPRef} nightFactorRef={nightFactorRef} />
      <ChimneySmoke progressRef={smoothPRef} />
    </>
  );
}

useGLTF.preload('/models/namaa_village.glb?v=5');

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function LandingVillage3D({
  progressRef,
  isNight,
}: {
  progressRef: React.MutableRefObject<number>;
  isNight: boolean;
}) {
  const hoverRef = useRef({ x: 0, y: 0 });
  const dragOrbitRef = useRef({ yaw: 0, pitch: 0 });
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      hoverRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      hoverRef.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      if (draggingRef.current) {
        const dx = e.clientX - lastPtrRef.current.x;
        const dy = e.clientY - lastPtrRef.current.y;
        lastPtrRef.current.x = e.clientX;
        lastPtrRef.current.y = e.clientY;
        dragOrbitRef.current.yaw = clamp(dragOrbitRef.current.yaw - dx * 0.0032, -0.48, 0.48);
        dragOrbitRef.current.pitch = clamp(dragOrbitRef.current.pitch + dy * 0.0022, -0.10, 0.22);
      }
    };
    const onUp = () => {
      draggingRef.current = false;
      wrapRef.current?.classList.remove('is-dragging');
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    draggingRef.current = true;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    wrapRef.current?.classList.add('is-dragging');
  };

  const onDoubleClick = () => {
    dragOrbitRef.current = { yaw: 0, pitch: 0 };
  };

  const fallback = (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: isNight
          ? 'linear-gradient(180deg, #050B18 0%, #102042 55%, #193255 100%)'
          : 'linear-gradient(180deg, #647EA8 0%, #F3B496 55%, #58B37A 100%)',
        display: 'grid',
        placeItems: 'center',
        color: isNight ? '#F8FAFC' : '#13294B',
        fontWeight: 700,
      }}
    >
      جاري تجهيز قرية نماء ثلاثية الأبعاد...
    </div>
  );

  return (
    <div
      ref={wrapRef}
      className="lp-canvas-wrap"
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      aria-label="قرية نماء ثلاثية الأبعاد — حرّك الماوس أو اسحب لاستكشاف الزوايا"
    >
      <CanvasErrorBoundary fallback={fallback}>
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ fov: 36, near: 0.2, far: 140, position: [0.4, 5.4, 18.4] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <Suspense fallback={null}>
            <DioramaContent
              targetProgressRef={progressRef}
              isNight={isNight}
              hoverRef={hoverRef}
              dragOrbitRef={dragOrbitRef}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
