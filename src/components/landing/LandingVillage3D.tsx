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
  { at: 0.0, name: 'بذرة', caption: 'بذرة صغيرة تنتظر أول ريال', riyal: 0 },
  { at: 0.12, name: 'أول بيت', caption: 'النبتة تكبر وأول البيوت تنبني', riyal: 150 },
  { at: 0.34, name: 'حيّ يتطوّر', caption: 'الأكواخ تتحوّل لبيوت جميلة', riyal: 450 },
  { at: 0.56, name: 'سوق وطاحونة', caption: 'السوق يفتح والطاحونة تدور', riyal: 800 },
  { at: 0.80, name: 'القلعة', caption: 'مملكة الادخار اكتملت!', riyal: 1250 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Elastic pop-out easing so 3D buildings spring cleanly out of the ground */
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

/** Smoothly animate a 3D node popping out of the ground from p0..p1 */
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

/** Animate Tier 1 starter cabin: grows in at [in0..in1], then squashes cleanly out when Tier 2 upgrades at [out0..out1] */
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

/** Draw crisp live Arabic Savings Billboard onto the 1024x664 HTML5 CanvasTexture */
function drawBillboardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
) {
  const riyal = Math.round(clamp(p) * 1250);
  const current =
    [...LANDING_MILESTONES].reverse().find((m) => p >= m.at) ?? LANDING_MILESTONES[0];

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Warm parchment storybook background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#FFFDF7');
  bgGrad.addColorStop(1, '#F9F0DB');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle top sky ribbon accent
  ctx.fillStyle = '#13294B';
  ctx.fillRect(0, 0, w, 122);

  // Decorative gold rule below header
  ctx.fillStyle = '#F4B63F';
  ctx.fillRect(0, 122, w, 10);

  // Header text (RTL Arabic)
  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';

  // Right title: المدخرات
  ctx.font = '700 44px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  ctx.fillStyle = '#F7E7C6';
  ctx.textAlign = 'right';
  ctx.fillText('مدخرات القرية', w - 44, 64);

  // Left giant golden riyal counter
  ctx.font = '400 66px "Lalezar", "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = '#FFD15C';
  ctx.textAlign = 'left';
  ctx.fillText(`${riyal.toLocaleString('ar-SA')} ريال`, 44, 68);

  // Progress bar frame
  const barX = 48;
  const barY = 172;
  const barW = w - 96;
  const barH = 48;
  const barR = 24;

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

  // Bar track
  roundRect(barX, barY, barW, barH, barR);
  ctx.fillStyle = '#EFE0BE';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#13294B';
  ctx.stroke();

  // Bar golden fill (fills right-to-left for RTL!)
  const fillW = Math.max(0, (barW - 12) * clamp(p));
  if (fillW > 8) {
    const fGrad = ctx.createLinearGradient(barX + barW, barY, barX, barY);
    fGrad.addColorStop(0, '#F4B63F');
    fGrad.addColorStop(0.6, '#FFD15C');
    fGrad.addColorStop(1, '#2E7D5B');
    roundRect(barX + barW - 6 - fillW, barY + 6, fillW, barH - 12, barR - 6);
    ctx.fillStyle = fGrad;
    ctx.fill();
  }

  // Percentage pill right under bar
  ctx.font = '700 28px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  ctx.fillStyle = '#2E7D5B';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.round(clamp(p) * 100)}٪`, barX + 6, barY + barH + 34);

  ctx.fillStyle = '#13294B';
  ctx.textAlign = 'right';
  ctx.fillText(current.caption, w - 48, barY + barH + 34);

  // 5 Milestone Pills grid (clean 2+3 or 5-column RTL strip)
  const pillY = 304;
  const pillGap = 16;
  const cols = LANDING_MILESTONES.length;
  const totalInnerW = w - 96;
  const pillW = (totalInnerW - pillGap * (cols - 1)) / cols;
  const pillH = 228;

  LANDING_MILESTONES.forEach((m, idx) => {
    const reached = p >= m.at - 0.005;
    const isCurrent = m === current;
    // RTL order: idx 0 on the RIGHT
    const px = w - 48 - (idx + 1) * pillW - idx * pillGap;

    roundRect(px, pillY, pillW, pillH, 24);
    ctx.fillStyle = isCurrent ? '#CDEBF5' : reached ? '#E5F5EC' : '#F3ECD9';
    ctx.fill();
    ctx.lineWidth = isCurrent ? 7 : 4;
    ctx.strokeStyle = isCurrent ? '#13294B' : reached ? '#2E7D5B' : '#B9AE96';
    ctx.stroke();

    // Stage badge circle
    const cx = px + pillW / 2;
    const cy = pillY + 66;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = reached ? (isCurrent ? '#F4B63F' : '#2E7D5B') : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#13294B';
    ctx.stroke();

    // Checkmark or step number
    ctx.font = '700 32px "IBM Plex Sans Arabic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = reached ? (isCurrent ? '#13294B' : '#FFFFFF') : '#8C8575';
    ctx.fillText(reached ? '✓' : `${idx + 1}`, cx, cy + 2);

    // Stage name
    ctx.font = '400 36px "Lalezar", "IBM Plex Sans Arabic", sans-serif';
    ctx.fillStyle = reached ? '#13294B' : '#736C5E';
    ctx.fillText(m.name, cx, pillY + 144);

    // Stage riyal target
    ctx.font = '700 24px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillStyle = reached ? '#2E7D5B' : '#857E6F';
    ctx.fillText(`${m.riyal.toLocaleString('ar-SA')} ﷼`, cx, pillY + 190);
  });

  // Bottom encouragement strip
  roundRect(48, 560, w - 96, 68, 18);
  ctx.fillStyle = '#13294B';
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

/** Custom stylized cartoon gradient sky dome with glowing sunrise halo */
function StorybookSky({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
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

  const tmpTop = useMemo(() => new THREE.Color(), []);
  const tmpMid = useMemo(() => new THREE.Color(), []);
  const tmpBot = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const p = clamp(progressRef.current);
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
    mat.uniforms.uTopColor.value.copy(tmpTop);
    mat.uniforms.uMidColor.value.copy(tmpMid);
    mat.uniforms.uBotColor.value.copy(tmpBot);

    const sunX = THREE.MathUtils.lerp(-1.2, 4.2, p);
    const sunY = THREE.MathUtils.lerp(2.2, 8.7, easeOutCubic(p));
    mat.uniforms.uSunDir.value.set(sunX, sunY, -14.8).normalize();
    mat.uniforms.uSunIntensity.value = THREE.MathUtils.lerp(0.85, 0.55, p);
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
            float halo = pow(sunDot, 10.0) * uSunIntensity * 0.65 + pow(sunDot, 48.0) * 0.45;
            col += uSunColor * halo;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/** Floating golden sparkles rising gently as the village thrives */
function GoldenSparkles({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const count = 42;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 73.13) % 18) - 9,
        z: ((i * 41.7) % 10) - 6.5,
        yBase: 0.9 + ((i * 19.3) % 4.5),
        speed: 0.35 + ((i * 11.7) % 0.55),
        phase: (i * 2.17) % (Math.PI * 2),
        size: 0.07 + ((i * 5.3) % 0.08),
      })),
    [],
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = clock.getElapsedTime();
    const p = clamp(progressRef.current);
    const activeFactor = clamp((p - 0.05) / 0.35);

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const cycle = ((t * s.speed + s.phase) % 5.5) / 5.5;
      const y = s.yBase + cycle * 4.2;
      const fade = Math.sin(cycle * Math.PI) * activeFactor;
      const sc = Math.max(0.0001, s.size * fade * (0.65 + 0.5 * p));
      dummy.position.set(s.x + Math.sin(t + s.phase) * 0.35, y, s.z);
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
        color="#FFD86B"
        emissive="#FFB72B"
        emissiveIntensity={1.6}
        roughness={0.2}
        metalness={0.6}
      />
    </instancedMesh>
  );
}

/** Main animated Blender Diorama controller */
function DioramaContent({
  targetProgressRef,
  mouseRef,
}: {
  targetProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const gltf = useGLTF('/models/namaa_village.glb');
  const { camera, size, scene: threeScene } = useThree();

  // Smooth damped progress (0..1)
  const smoothPRef = useRef(0);
  const lastDrawBucketRef = useRef(-1);

  // Lights & Fog refs
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);

  // Reusable colors & vectors (zero per-frame GC churn!)
  const tmpCamPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLookAt = useMemo(() => new THREE.Vector3(), []);
  const cSunDawn = useMemo(() => new THREE.Color('#FF9E5E'), []);
  const cSunNoon = useMemo(() => new THREE.Color('#FFF8E7'), []);
  const cHemiSkyDawn = useMemo(() => new THREE.Color('#F8B899'), []);
  const cHemiSkyNoon = useMemo(() => new THREE.Color('#BFE9FA'), []);
  const cHemiGndDawn = useMemo(() => new THREE.Color('#2E6648'), []);
  const cHemiGndNoon = useMemo(() => new THREE.Color('#479A6B'), []);
  const cFogDawn = useMemo(() => new THREE.Color('#FADAC2'), []);
  const cFogNoon = useMemo(() => new THREE.Color('#D3EFFA'), []);

  // Live HTML5 CanvasTexture for the 3D Mountain Billboard screen!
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

  // Clone/prepare scene & cache named object references + base Y positions
  const { rootScene, nodes, baseY, cloudBaseX } = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    const map: Record<string, THREE.Object3D> = {};
    const yMap: Record<string, number> = {};
    const cX: Record<string, number> = {};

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
          mesh.name === 'Billboard_Screen';
        mesh.castShadow = !isSkyProp && mesh.name !== 'River_Water';
        mesh.receiveShadow = !isSkyProp;

        // Swap Billboard_Screen material with crisp live CanvasTexture + gentle screen glow!
        if (mesh.name === 'Billboard_Screen') {
          mesh.material = new THREE.MeshStandardMaterial({
            map: billboardTexture,
            emissiveMap: billboardTexture,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveIntensity: 0.28,
            roughness: 0.35,
            metalness: 0.0,
          });
        }
      }
    });

    return { rootScene: cloned, nodes: map, baseY: yMap, cloudBaseX: cX };
  }, [gltf.scene, billboardTexture]);

  // Initial draw & redraw once Google Fonts finish loading
  useEffect(() => {
    const ctx = billboardCanvas.getContext('2d');
    if (ctx) {
      drawBillboardCanvas(ctx, billboardCanvas.width, billboardCanvas.height, smoothPRef.current);
      billboardTexture.needsUpdate = true;
    }
    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        const c = billboardCanvas.getContext('2d');
        if (c) {
          drawBillboardCanvas(c, billboardCanvas.width, billboardCanvas.height, smoothPRef.current);
          billboardTexture.needsUpdate = true;
        }
      });
    }
    return () => {
      alive = false;
      billboardTexture.dispose();
    };
  }, [billboardCanvas, billboardTexture]);

  // Attach dynamic fog once
  useEffect(() => {
    const fog = new THREE.Fog('#FADAC2', 26, 68);
    threeScene.fog = fog;
    (fogRef as React.MutableRefObject<THREE.Fog | null>).current = fog;
    return () => {
      threeScene.fog = null;
    };
  }, [threeScene]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    // Smooth cinematic damping toward scroll progress
    const targetP = clamp(targetProgressRef.current);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

    // 1. Redraw 3D Billboard CanvasTexture whenever progress ticks
    const bucket = Math.round(p * 250);
    if (bucket !== lastDrawBucketRef.current) {
      lastDrawBucketRef.current = bucket;
      const ctx = billboardCanvas.getContext('2d');
      if (ctx) {
        drawBillboardCanvas(ctx, billboardCanvas.width, billboardCanvas.height, p);
        billboardTexture.needsUpdate = true;
      }
    }

    // 2. Giant 3D Golden Riyal Sun rising behind the mountain gap!
    const sunCoin = nodes['Sun_Coin'];
    if (sunCoin) {
      const sunX = THREE.MathUtils.lerp(-1.4, 4.2, p);
      const sunY = THREE.MathUtils.lerp(2.4, 8.7, easeOutCubic(p));
      sunCoin.position.set(sunX, sunY, -14.8);
      // Slight gentle wobble
      sunCoin.rotation.y = Math.sin(t * 0.65) * 0.08;
    }
    const sunRays = nodes['Sun_Rays'];
    if (sunRays) {
      sunRays.rotation.z = t * 0.22;
      const pulse = 1 + Math.sin(t * 2.2) * 0.035;
      sunRays.scale.setScalar(pulse);
    }

    // 3. Dynamic Dawn -> Morning -> Sunlit Noon Lighting + Shadows + Fog
    if (sunLightRef.current) {
      const sunX = THREE.MathUtils.lerp(-4.0, 9.0, p);
      const sunY = THREE.MathUtils.lerp(4.5, 16.5, p);
      const sunZ = THREE.MathUtils.lerp(-10.0, 9.5, p);
      sunLightRef.current.position.set(sunX, sunY, sunZ);
      sunLightRef.current.color.lerpColors(cSunDawn, cSunNoon, clamp(p * 1.35));
      sunLightRef.current.intensity = THREE.MathUtils.lerp(1.65, 2.95, clamp(p * 1.3));
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerpColors(cHemiSkyDawn, cHemiSkyNoon, clamp(p * 1.4));
      hemiLightRef.current.groundColor.lerpColors(cHemiGndDawn, cHemiGndNoon, clamp(p * 1.3));
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.85, 1.35, p);
    }
    if (fogRef.current) {
      fogRef.current.color.lerpColors(cFogDawn, cFogNoon, clamp(p * 1.4));
    }

    // 4. Hero Growing Sprout (Seed always visible -> Stage 1 -> Stage 2 -> Blooming Flowers!)
    applyGrow(nodes['Sprout_Stage1'], p, 0.015, 0.16, baseY['Sprout_Stage1'] ?? 0, 0.25);
    applyGrow(nodes['Sprout_Stage2'], p, 0.14, 0.32, baseY['Sprout_Stage2'] ?? 0, 0.35);
    applyGrow(nodes['Sprout_Flowers'], p, 0.18, 0.38, baseY['Sprout_Flowers'] ?? 0, 0.18);
    // Gentle breeze sway on sprout
    if (nodes['Sprout_Stage2'] && nodes['Sprout_Stage2'].visible) {
      nodes['Sprout_Stage2'].rotation.z = Math.sin(t * 2.0) * 0.04;
    }

    // 5. Lush Nature Waves (Palms, Trees, Flowering Bushes sprouting across the valley!)
    const palmStarts = [0.06, 0.11, 0.18, 0.28, 0.35, 0.44, 0.52];
    palmStarts.forEach((st, i) => {
      const name = `Palm_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.14, baseY[name] ?? 0, 0.7);
      if (nodes[name] && nodes[name].visible) {
        nodes[name].rotation.z = Math.sin(t * 1.4 + i * 1.1) * 0.03;
      }
    });

    const treeStarts = [0.10, 0.16, 0.24, 0.32, 0.08, 0.13];
    treeStarts.forEach((st, i) => {
      const name = `Tree_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.14, baseY[name] ?? 0, 0.5);
    });

    const bushStarts = [0.04, 0.07, 0.15, 0.20, 0.27, 0.33, 0.40, 0.46];
    bushStarts.forEach((st, i) => {
      const name = `Bush_${i + 1}`;
      applyGrow(nodes[name], p, st, st + 0.12, baseY[name] ?? 0, 0.25);
    });

    // 6. TRUE MULTI-TIER EVOLVING HOUSES (Starter Cabin -> Evolved Cottage -> Royal Dormer/Porch/Fence Upgrade!)
    const houseTimings = [
      { t1In: [0.08, 0.18], t1Out: [0.26, 0.32], t2: [0.27, 0.40], t3: [0.56, 0.68] },
      { t1In: [0.12, 0.22], t1Out: [0.30, 0.36], t2: [0.31, 0.44], t3: [0.60, 0.72] },
      { t1In: [0.16, 0.26], t1Out: [0.34, 0.40], t2: [0.35, 0.48], t3: [0.64, 0.75] },
      { t1In: [0.20, 0.30], t1Out: [0.38, 0.44], t2: [0.39, 0.52], t3: [0.67, 0.78] },
      { t1In: [0.24, 0.34], t1Out: [0.42, 0.48], t2: [0.43, 0.56], t3: [0.70, 0.81] },
    ];
    houseTimings.forEach((ht, idx) => {
      const i = idx + 1;
      applyTier1Morph(
        nodes[`HousePlot_${i}_Tier1`],
        p,
        ht.t1In[0],
        ht.t1In[1],
        ht.t1Out[0],
        ht.t1Out[1],
      );
      applyGrow(
        nodes[`HousePlot_${i}_Tier2`],
        p,
        ht.t2[0],
        ht.t2[1],
        baseY[`HousePlot_${i}_Tier2`] ?? 0,
        0.55,
      );
      applyGrow(
        nodes[`HousePlot_${i}_Tier3`],
        p,
        ht.t3[0],
        ht.t3[1],
        baseY[`HousePlot_${i}_Tier3`] ?? 0,
        0.35,
      );
    });

    // 7. Hero Landmarks: Market, Windmill (+ spinning blades), LampPosts, Fortress Wall, Grand Castle (+ waving flag)
    applyGrow(nodes['Stage_Market'], p, 0.44, 0.60, baseY['Stage_Market'] ?? 0, 0.8);
    applyGrow(nodes['Stage_Windmill'], p, 0.52, 0.68, baseY['Stage_Windmill'] ?? 0, 1.0);
    applyGrow(nodes['Stage_LampPosts'], p, 0.48, 0.64, baseY['Stage_LampPosts'] ?? 0, 0.45);
    applyGrow(nodes['Stage_Wall'], p, 0.64, 0.78, baseY['Stage_Wall'] ?? 0, 0.9);
    applyGrow(nodes['Stage_Castle'], p, 0.74, 0.94, baseY['Stage_Castle'] ?? 0, 1.4);

    // Continuous living motion on windmill blades, castle flag, and clouds
    const blades = nodes['Windmill_Blades'];
    if (blades) {
      blades.rotation.z -= delta * (1.15 + p * 0.6);
    }
    const flag = nodes['Castle_Flag'];
    if (flag) {
      flag.rotation.y = Math.sin(t * 3.4) * 0.18;
    }

    // Subtle floating clouds drifting slowly
    for (let c = 1; c <= 4; c++) {
      const name = `Cloud_${c}`;
      const cloud = nodes[name];
      if (cloud && cloudBaseX[name] !== undefined) {
        cloud.position.x = cloudBaseX[name] + Math.sin(t * (0.14 + c * 0.03) + c * 1.7) * 1.15;
      }
    }

    // Subtle breathing hover on the 3D Mountain Billboard
    const bb = nodes['Billboard_Mountain'];
    if (bb) {
      bb.position.y = (baseY['Billboard_Mountain'] ?? 5.45) + Math.sin(t * 1.3) * 0.05;
    }

    // 8. Smooth Camera Choreography + Subtle Mouse Parallax + Responsive Framing
    const aspect = size.width / Math.max(1, size.height);
    const isNarrow = aspect < 0.95;

    const camStartZ = isNarrow ? 25.5 : 18.2;
    const camEndZ = isNarrow ? 28.5 : 22.0;
    const camStartY = isNarrow ? 5.9 : 5.4;
    const camEndY = isNarrow ? 7.2 : 6.7;
    const camStartX = isNarrow ? -0.7 : 0.4;
    const camEndX = isNarrow ? -0.35 : -0.25;

    const px = mouseRef.current.x * (isNarrow ? 0.3 : 0.85);
    const py = mouseRef.current.y * (isNarrow ? 0.2 : 0.45);

    tmpCamPos.set(
      THREE.MathUtils.lerp(camStartX, camEndX, p) + px,
      THREE.MathUtils.lerp(camStartY, camEndY, p) + py,
      THREE.MathUtils.lerp(camStartZ, camEndZ, p),
    );
    camera.position.lerp(tmpCamPos, 1 - Math.exp(-5 * delta));

    tmpLookAt.set(
      THREE.MathUtils.lerp(isNarrow ? -0.7 : -0.55, isNarrow ? -0.45 : -0.35, p),
      THREE.MathUtils.lerp(2.8, 3.85, p),
      -1.8,
    );
    camera.lookAt(tmpLookAt);
  });

  return (
    <>
      <StorybookSky progressRef={smoothPRef} />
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
      <directionalLight position={[-10, 8, 12]} intensity={0.45} color="#CDEBF5" />
      <primitive object={rootScene} />
      <GoldenSparkles progressRef={smoothPRef} />
    </>
  );
}

useGLTF.preload('/models/namaa_village.glb');

/** WebGL Error Boundary so older browsers never crash the page */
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
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseRef.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const fallback = (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, #647EA8 0%, #F3B496 55%, #58B37A 100%)',
        display: 'grid',
        placeItems: 'center',
        color: '#13294B',
        fontWeight: 700,
      }}
    >
      جاري تجهيز قرية نماء ثلاثية الأبعاد...
    </div>
  );

  return (
    <div className="lp-canvas-wrap" aria-label="قرية نماء ثلاثية الأبعاد تتطور مع التمرير">
      <CanvasErrorBoundary fallback={fallback}>
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ fov: 36, near: 0.2, far: 140, position: [0.4, 5.2, 17.6] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <Suspense fallback={null}>
            <DioramaContent targetProgressRef={progressRef} mouseRef={mouseRef} />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
