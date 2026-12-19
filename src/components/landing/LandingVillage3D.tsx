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

function easeOutCubic(t: number): number {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBackSoft(t: number): number {
  const x = clamp(t);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/**
 * Grounded architectural unfold:
 * Keeps the object's base 100% locked to its ground terrace (`baseY`) so NOTHING ever floats!
 * Horizontally unfolds smoothly while rising cleanly upward from its stone foundation.
 */
function applyGroundedUnfold(
  obj: THREE.Object3D | undefined,
  p: number,
  p0: number,
  p1: number,
  baseY: number,
) {
  if (!obj) return;
  const raw = clamp((p - p0) / Math.max(0.001, p1 - p0));
  if (raw <= 0.001) {
    obj.visible = false;
    obj.scale.setScalar(0.0001);
    obj.position.y = baseY;
    return;
  }
  obj.visible = true;
  const xz = 0.25 + 0.75 * easeOutCubic(raw);
  const sy = Math.max(0.02, easeOutBackSoft(raw));
  obj.scale.set(xz, sy, xz);
  obj.position.y = baseY;
}

/** Smooth organic botanical sprout/tree grow locked firmly to ground */
function applyBotanicalGrow(
  obj: THREE.Object3D | undefined,
  p: number,
  p0: number,
  p1: number,
  baseY: number,
) {
  if (!obj) return;
  const raw = clamp((p - p0) / Math.max(0.001, p1 - p0));
  if (raw <= 0.001) {
    obj.visible = false;
    obj.scale.setScalar(0.0001);
    obj.position.y = baseY;
    return;
  }
  obj.visible = true;
  const s = easeOutBackSoft(raw);
  obj.scale.set(easeOutCubic(raw), Math.max(0.01, s), easeOutCubic(raw));
  obj.position.y = baseY;
}

/**
 * Clean non-overlapping starter cottage lifecycle:
 * Unfolds smoothly from its grounded stone base, then cleanly retracts into the foundation
 * right BEFORE Tier 2 rises — zero mesh overlap or z-fighting!
 */
function applyStarterCottage(
  obj: THREE.Object3D | undefined,
  p: number,
  in0: number,
  in1: number,
  out0: number,
  out1: number,
  baseY: number,
) {
  if (!obj) return;
  obj.position.y = baseY;
  if (p <= in0 || p >= out1) {
    obj.visible = false;
    obj.scale.setScalar(0.0001);
    return;
  }
  obj.visible = true;
  if (p < out0) {
    const raw = clamp((p - in0) / Math.max(0.001, in1 - in0));
    const xz = 0.25 + 0.75 * easeOutCubic(raw);
    const sy = Math.max(0.02, easeOutBackSoft(raw));
    obj.scale.set(xz, sy, xz);
  } else {
    const k = clamp((p - out0) / Math.max(0.001, out1 - out0));
    const shrink = 1 - easeOutCubic(k);
    obj.scale.set(0.35 + 0.65 * shrink, Math.max(0.01, shrink), 0.35 + 0.65 * shrink);
  }
}

/** Meandering river centerline matching Blender `river_center_y(x)` -> Three.js Z = -Y_blender */
function riverCenterZ(x: number): number {
  return 6.8 + 0.14 * x + 1.1 * Math.sin(x * 0.13 + 0.45);
}

/** Draw crisp live Arabic Savings Billboard onto the 1024x664 HTML5 CanvasTexture (supports refined Day & Night!) */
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
    bgGrad.addColorStop(0, '#0F203C');
    bgGrad.addColorStop(1, '#081428');
  } else {
    bgGrad.addColorStop(0, '#FFFDF7');
    bgGrad.addColorStop(1, '#F8EED8');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Header strip
  ctx.fillStyle = isNight ? '#071122' : '#13294B';
  ctx.fillRect(0, 0, w, 124);

  // Subtle accent bar
  ctx.fillStyle = isNight ? '#355A8E' : '#F4B63F';
  ctx.fillRect(0, 124, w, 8);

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
  ctx.fillStyle = isNight ? '#162A4C' : '#EFE0BE';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isNight ? '#335280' : '#13294B';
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

  ctx.fillStyle = isNight ? '#E8F0FC' : '#13294B';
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
      ctx.fillStyle = isCurrent ? '#1B3A69' : reached ? '#12343A' : '#101F38';
      ctx.strokeStyle = isCurrent ? '#6CA6F0' : reached ? '#2F8F6B' : '#243C61';
    } else {
      ctx.fillStyle = isCurrent ? '#CDEBF5' : reached ? '#E5F5EC' : '#F3ECD9';
      ctx.strokeStyle = isCurrent ? '#13294B' : reached ? '#2E7D5B' : '#B9AE96';
    }
    ctx.fill();
    ctx.lineWidth = isCurrent ? 5 : 3;
    ctx.stroke();

    const cx = px + pillW / 2;
    const cy = pillY + 66;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = reached ? (isCurrent ? '#F4B63F' : '#2E7D5B') : isNight ? '#0B172B' : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isNight ? '#355585' : '#13294B';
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
  ctx.fillStyle = isNight ? '#1B3763' : '#13294B';
  ctx.fill();
  ctx.font = '700 28px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = '#FFFDF7';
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
      uSunIntensity: { value: 0.72 },
    }),
    [],
  );

  const dawnTop = useMemo(() => new THREE.Color('#5D7BA8'), []);
  const dawnMid = useMemo(() => new THREE.Color('#F4B99B'), []);
  const dawnBot = useMemo(() => new THREE.Color('#FDE5CC'), []);

  const mornTop = useMemo(() => new THREE.Color('#479FD9'), []);
  const mornMid = useMemo(() => new THREE.Color('#97D7F0'), []);
  const mornBot = useMemo(() => new THREE.Color('#FCECD2'), []);

  const noonTop = useMemo(() => new THREE.Color('#2F8CD0'), []);
  const noonMid = useMemo(() => new THREE.Color('#8CD0EB'), []);
  const noonBot = useMemo(() => new THREE.Color('#E3F6FC'), []);

  const nightTop = useMemo(() => new THREE.Color('#040915'), []);
  const nightMid = useMemo(() => new THREE.Color('#0D1D3B'), []);
  const nightBot = useMemo(() => new THREE.Color('#1B315A'), []);

  const sunColDay = useMemo(() => new THREE.Color('#FFDB82'), []);
  const moonColNight = useMemo(() => new THREE.Color('#A8C9FF'), []);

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

    tmpTop.lerp(nightTop, nf);
    tmpMid.lerp(nightMid, nf);
    tmpBot.lerp(nightBot, nf);

    mat.uniforms.uTopColor.value.copy(tmpTop);
    mat.uniforms.uMidColor.value.copy(tmpMid);
    mat.uniforms.uBotColor.value.copy(tmpBot);

    const celX = THREE.MathUtils.lerp(-1.6, 2.2, p);
    const celY = THREE.MathUtils.lerp(4.6, 9.5, easeOutCubic(p));
    mat.uniforms.uSunDir.value.set(celX, celY, -21.0).normalize();
    mat.uniforms.uSunColor.value.lerpColors(sunColDay, moonColNight, nf);
    mat.uniforms.uSunIntensity.value = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.9, 0.58, p),
      0.52,
      nf,
    );
  });

  return (
    <mesh scale={[-1, 1, 1]} frustumCulled={false}>
      <sphereGeometry args={[120, 32, 20]} />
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

/** Soft Painterly Additive Radial Glow Halo right behind the Sculpted 3D Sun & Crescent Moon! */
function CelestialGlowHalo({
  progressRef,
  nightFactorRef,
}: {
  progressRef: React.MutableRefObject<number>;
  nightFactorRef: React.MutableRefObject<number>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#FFD466') },
      uOpacity: { value: 0.65 },
    }),
    [],
  );
  const cSun = useMemo(() => new THREE.Color('#FFD25A'), []);
  const cMoon = useMemo(() => new THREE.Color('#8FB8FF'), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;
    const p = clamp(progressRef.current);
    const nf = clamp(nightFactorRef.current);
    const t = clock.getElapsedTime();

    const sunX = THREE.MathUtils.lerp(-1.6, 2.2, p);
    const sunY = THREE.MathUtils.lerp(4.6, 9.5, easeOutCubic(p));
    const moonX = THREE.MathUtils.lerp(2.0, 6.2, p);
    const moonY = THREE.MathUtils.lerp(4.8, 9.6, easeOutCubic(p));

    mesh.position.set(
      THREE.MathUtils.lerp(sunX, moonX, nf),
      THREE.MathUtils.lerp(sunY, moonY, nf),
      -21.9,
    );
    const pulse = 1 + Math.sin(t * 2.0) * 0.04;
    const sc = THREE.MathUtils.lerp(11.5, 8.8, nf) * pulse;
    mesh.scale.set(sc, sc, 1);

    mat.uniforms.uColor.value.lerpColors(cSun, cMoon, nf);
    mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.68, 0.48, nf);
  });

  return (
    <mesh ref={meshRef} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        fog={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - vec2(0.5)) * 2.0;
            float glow = pow(max(0.0, 1.0 - d), 2.35);
            gl_FragColor = vec4(uColor, glow * uOpacity);
          }
        `}
      />
    </mesh>
  );
}

/** Twinkling 3D Starfield + Shooting Stars (fog={false} so they shine crisply in Night Mode!) */
function NightStarsAndMeteors({ nightFactorRef }: { nightFactorRef: React.MutableRefObject<number> }) {
  const starCount = 360;
  const starRef = useRef<THREE.InstancedMesh>(null);
  const meteorRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stars = useMemo(
    () =>
      Array.from({ length: starCount }, (_, i) => {
        const hash = (n: number) => {
          const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        const azimuth = (hash(i + 1) * 124 - 62) * (Math.PI / 180);
        const elev = (4.5 + hash(i * 3.17 + 41.3) * 27) * (Math.PI / 180);
        const r = 60 + hash(i * 7.13 + 9.7) * 22;
        return {
          x: Math.sin(azimuth) * Math.cos(elev) * r,
          y: 5.2 + Math.sin(elev) * r * 0.58,
          z: -Math.cos(azimuth) * Math.cos(elev) * r - 6,
          size: 0.16 + hash(i * 5.29 + 19.1) * 0.34,
          phase: hash(i * 2.71 + 3.4) * Math.PI * 2,
          speed: 1.4 + hash(i * 4.11 + 8.2) * 2.4,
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
          THREE.MathUtils.lerp(24, -18, k),
          THREE.MathUtils.lerp(21, 12.5, k),
          -34,
        );
        const fade = Math.sin(k * Math.PI) * nf;
        meteorRef.current.scale.set(3.2 * fade, 0.13 * fade, 0.13 * fade);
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
        x: ((i * 73.13) % 24) - 12,
        z: ((i * 41.7) % 14) - 8.5,
        yBase: 1.1 + ((i * 19.3) % 4.8),
        speed: 0.30 + ((i * 11.7) % 0.50),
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
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.5, 3.4, nf);
    }

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const cycle = ((t * s.speed + s.phase) % 5.5) / 5.5;
      const y = s.yBase + (nf > 0.5 ? Math.sin(t * 1.6 + s.phase) * 0.75 : cycle * 3.8);
      const fade = (nf > 0.5 ? 0.55 + 0.45 * Math.sin(t * 3.1 + s.phase) : Math.sin(cycle * Math.PI)) * activeFactor;
      const sc = Math.max(0.0001, s.size * fade * (0.65 + 0.45 * p + nf * 0.55));
      dummy.position.set(
        s.x + Math.sin(t * (0.8 + nf * 0.4) + s.phase) * (0.38 + nf * 0.35),
        y,
        s.z + Math.cos(t * 0.7 + s.phase) * 0.35,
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
        emissiveIntensity={1.6}
        roughness={0.2}
        metalness={0.4}
        fog={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** Cozy rising cartoon chimney smoke puffs aligned with our 4 spacious valley homes! */
function ChimneySmoke({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const count = 16;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const origins = useMemo(
    () => [
      new THREE.Vector3(-4.95, 3.25, 1.85),
      new THREE.Vector3(5.6, 3.30, 1.75),
      new THREE.Vector3(10.55, 3.88, -1.05),
      new THREE.Vector3(-10.0, 3.78, -0.82),
    ],
    [],
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const p = clamp(progressRef.current);
    const active = clamp((p - 0.40) / 0.14);
    inst.visible = active > 0.01;
    if (!inst.visible) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const origin = origins[i % origins.length];
      const slot = Math.floor(i / origins.length);
      const cycle = (t * 0.38 + slot * 0.25) % 1.0;
      const y = origin.y + cycle * 1.65;
      const x = origin.x + Math.sin(t + i) * 0.12 + cycle * 0.22;
      const sc = Math.sin(cycle * Math.PI) * (0.12 + cycle * 0.20) * active;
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
      <meshStandardMaterial color="#FFF9EE" transparent opacity={0.58} roughness={0.95} />
    </instancedMesh>
  );
}

/** Shimmering stylized water-light sparkles gliding cleanly along our meandering valley river! */
function RiverSparkles({ nightFactorRef }: { nightFactorRef: React.MutableRefObject<number> }) {
  const count = 34;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const cDay = useMemo(() => new THREE.Color('#FFFFFF'), []);
  const cNight = useMemo(() => new THREE.Color('#C4ECFF'), []);

  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        u: i / count,
        lane: (((i * 7) % 5) - 2) * 0.45,
        speed: 0.036 + (i % 4) * 0.01,
        len: 0.46 + (i % 3) * 0.20,
        phase: i * 1.43,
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
      matRef.current.opacity = THREE.MathUtils.lerp(0.88, 0.78, nf);
    }

    for (let i = 0; i < count; i++) {
      const s = sparks[i];
      const u = (s.u + t * s.speed) % 1;
      const rx = THREE.MathUtils.lerp(-18.5, 16.5, u);
      const rz = riverCenterZ(rx) + s.lane;
      const slope = 0.14 + 1.1 * 0.13 * Math.cos(rx * 0.13 + 0.45);
      const rotZ = -Math.atan(slope);
      const pulse = Math.sin(u * Math.PI) * (0.58 + 0.42 * Math.sin(t * 3.4 + s.phase));
      dummy.position.set(rx, -0.255, rz);
      dummy.rotation.set(-Math.PI / 2, 0, rotZ);
      dummy.scale.set(Math.max(0.0001, s.len * pulse), Math.max(0.0001, 0.082 * pulse), 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={matRef} color="#FFFFFF" transparent opacity={0.88} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}

/** Main animated Blender Diorama controller with Grounded Unfolding, Day/Night & Interactive Orbit */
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
  const gltf = useGLTF('/models/namaa_village.glb?v=7');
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
  const nightLightGateRef = useRef<THREE.PointLight>(null);
  const nightLightPlazaRef = useRef<THREE.PointLight>(null);
  const nightLightMarketRef = useRef<THREE.PointLight>(null);
  const nightLightBillboardRef = useRef<THREE.PointLight>(null);
  const nightLightWindmillRef = useRef<THREE.PointLight>(null);
  const nightLightBridgeRef = useRef<THREE.PointLight>(null);

  const tmpCamPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLookAt = useMemo(() => new THREE.Vector3(), []);
  const cSunDawn = useMemo(() => new THREE.Color('#FFA466'), []);
  const cSunNoon = useMemo(() => new THREE.Color('#FFF8EA'), []);
  const cMoonLight = useMemo(() => new THREE.Color('#8FB8FF'), []);
  const cHemiSkyDawn = useMemo(() => new THREE.Color('#F8BC9D'), []);
  const cHemiSkyNoon = useMemo(() => new THREE.Color('#C0EAF9'), []);
  const cHemiSkyNight = useMemo(() => new THREE.Color('#2B4882'), []);
  const cHemiGndDawn = useMemo(() => new THREE.Color('#2F694B'), []);
  const cHemiGndNoon = useMemo(() => new THREE.Color('#479B6C'), []);
  const cHemiGndNight = useMemo(() => new THREE.Color('#0E1E34'), []);
  const cFogDawn = useMemo(() => new THREE.Color('#F9DFC7'), []);
  const cFogNoon = useMemo(() => new THREE.Color('#D3EFFA'), []);
  const cFogNight = useMemo(() => new THREE.Color('#112142'), []);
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
        mesh.castShadow = !isSkyProp && mesh.name !== 'River_Water' && !mesh.name.startsWith('Mountain_');
        mesh.receiveShadow = !isSkyProp;

        if (mesh.name === 'Billboard_Screen') {
          bbScreenMat = new THREE.MeshStandardMaterial({
            map: billboardTexture,
            emissiveMap: billboardTexture,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveIntensity: 0.40,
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
    const fog = new THREE.Fog('#F9DFC7', 38, 96);
    threeScene.fog = fog;
    (fogRef as React.MutableRefObject<THREE.Fog | null>).current = fog;
    return () => {
      threeScene.fog = null;
    };
  }, [threeScene]);

  const cCloudDay = useMemo(() => new THREE.Color('#FFFFFF'), []);
  const cCloudNight = useMemo(() => new THREE.Color('#344E7A'), []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    const targetP = clamp(targetProgressRef.current);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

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

    // 2. Sculpted 3D Sun & Crescent Moon rising gracefully through the Alpine Mountain Pass (100% below navbar!)
    const celX = THREE.MathUtils.lerp(-1.6, 2.2, p);
    const celY = THREE.MathUtils.lerp(4.6, 9.5, easeOutCubic(p));

    const sunCoin = nodes['Sun_Coin'];
    if (sunCoin) {
      const sunVis = 1 - clamp(nf * 1.4);
      sunCoin.visible = sunVis > 0.01;
      sunCoin.position.set(celX, celY - nf * 6.5, -21.0);
      sunCoin.scale.setScalar(Math.max(0.0001, sunVis * 1.02));
      sunCoin.rotation.y = Math.sin(t * 0.55) * 0.08;
    }
    const sunRaysInner = nodes['Sun_Rays_Inner'];
    if (sunRaysInner) {
      sunRaysInner.rotation.z = -t * 0.14;
      sunRaysInner.scale.setScalar(1 + Math.sin(t * 2.0) * 0.03);
    }
    const sunRays = nodes['Sun_Rays'];
    if (sunRays) {
      sunRays.rotation.z = t * 0.22;
      sunRays.scale.setScalar(1 + Math.sin(t * 2.4 + 1.1) * 0.04);
    }

    const moonCrescent = nodes['Moon_Crescent'];
    if (moonCrescent) {
      const moonVis = clamp((nf - 0.15) / 0.85);
      moonCrescent.visible = moonVis > 0.01;
      const moonX = THREE.MathUtils.lerp(2.0, 6.2, p);
      const moonY = THREE.MathUtils.lerp(4.8, 9.6, easeOutCubic(p));
      moonCrescent.position.set(moonX, moonY - (1 - moonVis) * 6.0, -21.0);
      moonCrescent.scale.setScalar(Math.max(0.0001, moonVis * 1.06));
      moonCrescent.rotation.z = Math.sin(t * 0.65) * 0.045;
    }
    const moonStars = nodes['Moon_Stars'];
    if (moonStars) {
      moonStars.scale.setScalar(0.92 + Math.sin(t * 2.8) * 0.12);
    }

    // 3. Dynamic Day/Night Lighting, Shadows, Fog, Cloud Tint & Warm Window/Lantern Glow
    if (sunLightRef.current) {
      const lx = THREE.MathUtils.lerp(-6.0, 11.0, p);
      const ly = THREE.MathUtils.lerp(7.5, 21.0, p);
      const lz = THREE.MathUtils.lerp(-14.0, 12.0, p);
      sunLightRef.current.position.set(lx, ly, lz);
      tmpCol.lerpColors(cSunDawn, cSunNoon, clamp(p * 1.35)).lerp(cMoonLight, nf);
      sunLightRef.current.color.copy(tmpCol);
      const dayIntensity = THREE.MathUtils.lerp(1.65, 2.85, clamp(p * 1.3));
      sunLightRef.current.intensity = THREE.MathUtils.lerp(dayIntensity, 1.05, nf);
    }
    if (hemiLightRef.current) {
      tmpCol.lerpColors(cHemiSkyDawn, cHemiSkyNoon, clamp(p * 1.4)).lerp(cHemiSkyNight, nf);
      hemiLightRef.current.color.copy(tmpCol);
      tmpCol.lerpColors(cHemiGndDawn, cHemiGndNoon, clamp(p * 1.3)).lerp(cHemiGndNight, nf);
      hemiLightRef.current.groundColor.copy(tmpCol);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.88, 1.32, p),
        0.58,
        nf,
      );
    }
    if (fogRef.current) {
      tmpCol.lerpColors(cFogDawn, cFogNoon, clamp(p * 1.4)).lerp(cFogNight, nf);
      fogRef.current.color.copy(tmpCol);
    }

    const lanternFlicker = 1 + Math.sin(t * 5.0) * 0.045;
    if (nightLightCastleRef.current) nightLightCastleRef.current.intensity = nf * 22 * clamp((p - 0.70) / 0.22) * lanternFlicker;
    if (nightLightGateRef.current) nightLightGateRef.current.intensity = nf * 18 * clamp((p - 0.58) / 0.20) * lanternFlicker;
    if (nightLightPlazaRef.current) nightLightPlazaRef.current.intensity = nf * 16 * lanternFlicker;
    if (nightLightMarketRef.current) nightLightMarketRef.current.intensity = nf * 16 * clamp((p - 0.44) / 0.18) * lanternFlicker;
    if (nightLightBillboardRef.current) nightLightBillboardRef.current.intensity = nf * 8.5;
    if (nightLightWindmillRef.current) nightLightWindmillRef.current.intensity = nf * 18 * clamp((p - 0.52) / 0.18) * lanternFlicker;
    if (nightLightBridgeRef.current) nightLightBridgeRef.current.intensity = nf * 14 * lanternFlicker;

    if (screenMat) {
      screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.38, 0.85, nf);
    }
    for (const gm of glowMaterials) {
      gm.emissiveIntensity = THREE.MathUtils.lerp(0.95, 3.1, nf);
    }
    for (const cm of cloudMaterials) {
      cm.color.lerpColors(cCloudDay, cCloudNight, nf);
      cm.emissiveIntensity = THREE.MathUtils.lerp(0.18, 0.02, nf);
    }

    // 4. Hero Growing Sprout (grounded smoothly on its stone-ringed knoll)
    applyBotanicalGrow(nodes['Sprout_Stage1'], p, 0.02, 0.15, baseY['Sprout_Stage1'] ?? 0);
    applyBotanicalGrow(nodes['Sprout_Stage2'], p, 0.14, 0.30, baseY['Sprout_Stage2'] ?? 0);
    applyBotanicalGrow(nodes['Sprout_Flowers'], p, 0.18, 0.36, baseY['Sprout_Flowers'] ?? 0);
    if (nodes['Sprout_Stage2'] && nodes['Sprout_Stage2'].visible) {
      nodes['Sprout_Stage2'].rotation.z = Math.sin(t * 2.0) * 0.035;
    }

    // 5. Lush Palms, Storybook Trees & Flowering Bushes (grounded botanical grow!)
    [0.05, 0.09, 0.14, 0.20, 0.28, 0.36, 0.44].forEach((st, i) => {
      const name = `Palm_${i + 1}`;
      applyBotanicalGrow(nodes[name], p, st, st + 0.13, baseY[name] ?? 0);
      if (nodes[name] && nodes[name].visible) {
        nodes[name].rotation.z = Math.sin(t * 1.35 + i * 1.1) * 0.025;
      }
    });
    [0.07, 0.12, 0.18, 0.24, 0.30, 0.35, 0.10, 0.16].forEach((st, i) => {
      const name = `Tree_${i + 1}`;
      applyBotanicalGrow(nodes[name], p, st, st + 0.13, baseY[name] ?? 0);
    });
    [0.04, 0.08, 0.15, 0.21, 0.28, 0.34, 0.40, 0.46].forEach((st, i) => {
      const name = `Bush_${i + 1}`;
      applyBotanicalGrow(nodes[name], p, st, st + 0.11, baseY[name] ?? 0);
    });

    // 6. Clean Grounded Non-Overlapping Evolution of our 4 Spacious Village Homes (tight handoff, zero empty-plot gap!)
    [
      { t1In: [0.08, 0.17], t1Out: [0.26, 0.295], t2: [0.295, 0.39], t3: [0.60, 0.71] },
      { t1In: [0.11, 0.20], t1Out: [0.29, 0.325], t2: [0.325, 0.42], t3: [0.64, 0.75] },
      { t1In: [0.14, 0.23], t1Out: [0.32, 0.355], t2: [0.355, 0.45], t3: [0.68, 0.79] },
      { t1In: [0.17, 0.26], t1Out: [0.35, 0.385], t2: [0.385, 0.48], t3: [0.72, 0.83] },
    ].forEach((ht, idx) => {
      const i = idx + 1;
      applyStarterCottage(
        nodes[`HousePlot_${i}_Tier1`],
        p,
        ht.t1In[0],
        ht.t1In[1],
        ht.t1Out[0],
        ht.t1Out[1],
        baseY[`HousePlot_${i}_Tier1`] ?? 0,
      );
      applyGroundedUnfold(nodes[`HousePlot_${i}_Tier2`], p, ht.t2[0], ht.t2[1], baseY[`HousePlot_${i}_Tier2`] ?? 0);
      applyGroundedUnfold(nodes[`HousePlot_${i}_Tier3`], p, ht.t3[0], ht.t3[1], baseY[`HousePlot_${i}_Tier3`] ?? 0);
    });

    // 7. Grounded Architectural Unfolding of Landmarks (ZERO floating!)
    applyGroundedUnfold(nodes['Village_Signpost'], p, 0.04, 0.14, baseY['Village_Signpost'] ?? 0);
    applyGroundedUnfold(nodes['Stage_Fountain'], p, 0.32, 0.45, baseY['Stage_Fountain'] ?? 0);
    applyGroundedUnfold(nodes['Stage_Market'], p, 0.44, 0.57, baseY['Stage_Market'] ?? 0);
    applyGroundedUnfold(nodes['Stage_Windmill'], p, 0.52, 0.66, baseY['Stage_Windmill'] ?? 0);
    applyGroundedUnfold(nodes['Stage_Wall'], p, 0.60, 0.74, baseY['Stage_Wall'] ?? 0);
    applyGroundedUnfold(nodes['Stage_LampPosts'], p, 0.58, 0.70, baseY['Stage_LampPosts'] ?? 0);
    applyGroundedUnfold(nodes['Stage_Castle'], p, 0.72, 0.88, baseY['Stage_Castle'] ?? 0);

    // Living Ambient Motion: Windmill Blades, Royal Flag, Gentle Sailboat Rock, Drifting Clouds!
    const blades = nodes['Windmill_Blades'];
    if (blades) blades.rotation.z -= delta * (1.15 + p * 0.65);

    const flag = nodes['Castle_Flag'];
    if (flag) flag.rotation.y = Math.sin(t * 3.4) * 0.16;

    const boat = nodes['River_Boat'];
    if (boat) {
      boat.position.y = (baseY['River_Boat'] ?? -0.26) + Math.sin(t * 2.0) * 0.035;
      boat.rotation.z = Math.sin(t * 1.5) * 0.04;
      boat.rotation.x = Math.cos(t * 1.8) * 0.03;
    }

    for (let c = 1; c <= 4; c++) {
      const name = `Cloud_${c}`;
      const cloud = nodes[name];
      if (cloud && cloudBaseX[name] !== undefined) {
        cloud.position.x = cloudBaseX[name] + Math.sin(t * (0.12 + c * 0.025) + c * 1.7) * 1.35;
      }
    }

    // 8. Interactive Free-Orbit Camera calibrated for the Wide, Spacious Storybook Valley!
    const aspect = size.width / Math.max(1, size.height);
    const portraitFactor = clamp((0.88 - aspect) / 0.42);
    const isNarrow = aspect < 0.95;

    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const persp = camera as THREE.PerspectiveCamera;
      const targetFov = THREE.MathUtils.lerp(36, 56, portraitFactor);
      if (Math.abs(persp.fov - targetFov) > 0.05) {
        persp.fov = THREE.MathUtils.damp(persp.fov, targetFov, 8, delta);
        persp.updateProjectionMatrix();
      }
    }

    if (fogRef.current) {
      fogRef.current.near = THREE.MathUtils.lerp(40, 62, portraitFactor);
      fogRef.current.far = THREE.MathUtils.lerp(104, 152, portraitFactor);
    }

    const desktopDist = THREE.MathUtils.lerp(27.0, 32.5, p);
    const portraitDist = THREE.MathUtils.lerp(51.0, 58.0, p);
    const baseDist = THREE.MathUtils.lerp(desktopDist, portraitDist, portraitFactor);

    const diveT = easeOutCubic(clamp((p - 0.90) / 0.10));
    const dist = baseDist - diveT * (isNarrow ? 2.4 : 1.8);

    const pivotX = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(-0.9, -0.5, p),
      THREE.MathUtils.lerp(-1.45, -1.05, p),
      portraitFactor,
    );
    const heroClearShift = (1 - clamp(p / 0.18)) * 1.0 * portraitFactor;
    const pivotY = THREE.MathUtils.lerp(2.4, 5.1, p) + diveT * 0.25 + heroClearShift;
    const pivotZ = -2.2;

    const totalYaw =
      dragOrbitRef.current.yaw +
      hoverRef.current.x * (isNarrow ? 0.04 : 0.14);
    const baseElev = THREE.MathUtils.lerp(0.16, 0.18, p);
    const totalPitch = clamp(
      baseElev + dragOrbitRef.current.pitch + hoverRef.current.y * (isNarrow ? 0.02 : 0.06),
      0.06,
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
      <CelestialGlowHalo progressRef={smoothPRef} nightFactorRef={nightFactorRef} />
      <NightStarsAndMeteors nightFactorRef={nightFactorRef} />
      <hemisphereLight ref={hemiLightRef} args={['#F8BC9D', '#2F694B', 1.0]} />
      <directionalLight
        ref={sunLightRef}
        position={[-6, 10, -12]}
        intensity={2.2}
        color="#FFAF6B"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={20}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={72}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-14, 10, 14]} intensity={0.42} color="#CDEBF5" />

      {/* Warm Night Village Illumination Pools matched to the spacious new valley! */}
      <pointLight ref={nightLightCastleRef} position={[0, 6.4, -8.5]} color="#FFBE55" intensity={0} distance={18} decay={1.6} />
      <pointLight ref={nightLightGateRef} position={[0, 4.4, -4.6]} color="#FFB94E" intensity={0} distance={15} decay={1.6} />
      <pointLight ref={nightLightPlazaRef} position={[0, 2.8, -0.3]} color="#FFB94E" intensity={0} distance={15} decay={1.6} />
      <pointLight ref={nightLightMarketRef} position={[-5.4, 3.4, -3.6]} color="#FFA942" intensity={0} distance={13} decay={1.6} />
      <pointLight ref={nightLightBillboardRef} position={[-11.8, 7.6, -5.0]} color="#FFE6B5" intensity={0} distance={12} decay={1.6} />
      <pointLight ref={nightLightWindmillRef} position={[8.2, 4.8, -5.6]} color="#FFBD59" intensity={0} distance={16} decay={1.5} />
      <pointLight ref={nightLightBridgeRef} position={[-3.8, 1.8, 6.4]} color="#FFB957" intensity={0} distance={13} decay={1.6} />

      <primitive object={rootScene} />
      <RiverSparkles nightFactorRef={nightFactorRef} />
      <AmbientMagicParticles progressRef={smoothPRef} nightFactorRef={nightFactorRef} />
      <ChimneySmoke progressRef={smoothPRef} />
    </>
  );
}

useGLTF.preload('/models/namaa_village.glb?v=7');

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
        dragOrbitRef.current.pitch = clamp(dragOrbitRef.current.pitch + dy * 0.0022, -0.08, 0.22);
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
          ? 'linear-gradient(180deg, #040915 0%, #0D1D3B 55%, #162E52 100%)'
          : 'linear-gradient(180deg, #5D7BA8 0%, #F4B99B 55%, #49AD64 100%)',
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
          camera={{ fov: 36, near: 0.3, far: 220, position: [-0.9, 7.2, 24.5] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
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
