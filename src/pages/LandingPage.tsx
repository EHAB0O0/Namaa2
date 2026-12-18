import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/* ------------------------------------------------------------------
 * Namaa landing page
 * Signature moment: a hand-drawn SVG village that builds itself as the
 * visitor scrolls, tied to a savings counter (riyal saved -> building).
 * Everything else stays quiet.
 * ------------------------------------------------------------------ */

const C = {
  ink: '#13294B',
  sky: '#CDEBF5',
  palm: '#2E7D5B',
  coin: '#F4B63F',
  sand: '#F7E7C6',
  white: '#FFFFFF',
  roof: '#D9534F',
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: string, b: string, t: number) => {
  const pa = a.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

/** Grow-in style for an SVG group that appears once scroll passes `t`. */
function grow(p: number, t: number, span = 0.07): React.CSSProperties {
  const s = clamp((p - t) / span);
  return {
    transform: `scale(${0.001 + s * 0.999})`,
    opacity: s > 0 ? 1 : 0,
    transformBox: 'fill-box',
    transformOrigin: '50% 100%',
  };
}

function House({ x, y, w = 70, wall = C.white, roof = C.roof }: { x: number; y: number; w?: number; wall?: string; roof?: string }) {
  const h = w * 0.7;
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={C.ink} strokeWidth={3} rx={3} />
      <path d={`M${x - 8} ${y - h} L${x + w / 2} ${y - h - w * 0.55} L${x + w + 8} ${y - h} Z`} fill={roof} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      <rect x={x + w * 0.38} y={y - h * 0.55} width={w * 0.24} height={h * 0.55} fill={C.ink} rx={2} />
      <rect x={x + w * 0.1} y={y - h * 0.75} width={w * 0.18} height={w * 0.16} fill={C.coin} stroke={C.ink} strokeWidth={2} />
    </g>
  );
}

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C4 -40 -4 -80 4 -110" stroke="#8A5A2B" strokeWidth={8} fill="none" strokeLinecap="round" />
      {[-60, -20, 20, 60, 100].map((a) => (
        <path key={a} d="M4 -110 q30 -10 52 14" stroke={C.palm} strokeWidth={9} fill="none" strokeLinecap="round" transform={`rotate(${a} 4 -110)`} />
      ))}
    </g>
  );
}

function Village({ p, narrow }: { p: number; narrow: boolean }) {
  const skyTop = mix('F6C9B5', '8FD0EA', clamp(p * 1.6));
  const skyBot = mix('FCE9D8', 'DFF3FA', clamp(p * 1.6));
  const sunY = 470 - clamp(p * 1.4) * 330;
  return (
    <svg viewBox={narrow ? '250 200 700 440' : '0 0 1200 640'} preserveAspectRatio={narrow ? 'xMidYMax meet' : 'xMidYMax slice'} className="lp-scene" role="img" aria-label="قرية تكبر كلما زادت المدخرات">
      <defs>
        <linearGradient id="lpSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect x="-2000" y="-2000" width="5200" height="2640" fill={skyTop} />
      <rect width="1200" height="640" fill="url(#lpSky)" />
      <circle cx={narrow ? 820 : 470} cy={sunY} r="58" fill={C.coin} stroke={C.ink} strokeWidth={3} />
      <text x={narrow ? 820 : 470} y={sunY + 14} textAnchor="middle" fontSize="40" fontWeight="700" fill={C.ink} style={{ fontFamily: 'Lalezar' }}>﷼</text>

      {/* hills */}
      <path d="M0 470 Q200 380 420 450 T820 430 T1200 440 V640 H0 Z" fill="#9CCFAE" />
      <path d="M0 520 Q300 460 600 510 T1200 500 V640 H0 Z" fill="#6DB58A" />

      {/* castle (final reward) */}
      <g style={grow(p, 0.82, 0.1)}>
        <rect x="520" y="300" width="160" height="200" fill={C.sand} stroke={C.ink} strokeWidth={4} />
        <rect x="490" y="250" width="56" height="250" fill={C.sand} stroke={C.ink} strokeWidth={4} />
        <rect x="654" y="250" width="56" height="250" fill={C.sand} stroke={C.ink} strokeWidth={4} />
        {[490, 506, 522, 654, 670, 686].map((x) => <rect key={x} x={x} y="236" width="10" height="16" fill={C.sand} stroke={C.ink} strokeWidth={3} />)}
        <path d="M570 500 v-60 a30 30 0 0 1 60 0 v60 z" fill={C.ink} />
        <line x1="600" y1="300" x2="600" y2="230" stroke={C.ink} strokeWidth={4} />
        <path d="M600 232 l46 14 l-46 14 z" fill={C.palm} stroke={C.ink} strokeWidth={3} />
      </g>

      {/* wall */}
      <g style={grow(p, 0.72)}>
        <rect x="380" y="470" width="440" height="40" fill="#E9D3A3" stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={384 + i * 40} y="456" width="20" height="16" fill="#E9D3A3" stroke={C.ink} strokeWidth={3} />)}
      </g>

      {/* windmill */}
      <g style={grow(p, 0.52)}>
        <path d="M1030 540 L1050 400 L1070 540 Z" fill={C.white} stroke={C.ink} strokeWidth={3} />
        <g className="lp-blades" style={{ transformOrigin: '1050px 400px' }}>
          {[0, 90, 180, 270].map((a) => <rect key={a} x="1046" y="330" width="8" height="70" fill={C.coin} stroke={C.ink} strokeWidth={2} transform={`rotate(${a} 1050 400)`} />)}
        </g>
        <circle cx="1050" cy="400" r="7" fill={C.ink} />
      </g>

      {/* market */}
      <g style={grow(p, 0.62)}>
        <rect x="150" y="490" width="120" height="60" fill={C.white} stroke={C.ink} strokeWidth={3} />
        <path d="M140 490 h140 l-10 -30 h-120 z" fill={C.coin} stroke={C.ink} strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${150 + i * 35} 460 v30`} stroke={C.roof} strokeWidth={10} />)}
      </g>

      {/* houses */}
      <g style={grow(p, 0.1)}><House x={300} y={560} /></g>
      <g style={grow(p, 0.2)}><House x={820} y={565} w={80} roof={C.palm} /></g>
      <g style={grow(p, 0.3)}><House x={60} y={580} w={64} roof={C.ink} wall={C.sand} /></g>
      <g style={grow(p, 0.38)}><House x={930} y={590} w={60} /></g>
      <g style={grow(p, 0.45)}><House x={420} y={600} w={58} roof={C.coin} /></g>

      {/* palms */}
      <g style={grow(p, 0.15)}><Palm x={250} y={570} /></g>
      <g style={grow(p, 0.34)}><Palm x={760} y={580} s={0.9} /></g>
      <g style={grow(p, 0.58)}><Palm x={1130} y={600} s={1.1} /></g>

      {/* the seed: always there, the start of everything */}
      <g transform="translate(600 610)">
        <path d="M0 0 v-34" stroke={C.palm} strokeWidth={6} strokeLinecap="round" />
        <path d="M0 -26 q-24 -4 -26 -26 q22 2 26 26" fill={C.palm} />
        <path d="M0 -20 q22 -2 26 -22 q-22 0 -26 22" fill="#4FA77C" />
      </g>
      <rect y="610" width="1200" height="30" fill="#4C9A6E" />
    </svg>
  );
}

const MILESTONES = [
  { at: 0, name: 'بذرة', riyal: 0 },
  { at: 0.1, name: 'أول بيت', riyal: 50 },
  { at: 0.45, name: 'حيّ صغير', riyal: 300 },
  { at: 0.62, name: 'سوق وطاحونة', riyal: 600 },
  { at: 0.82, name: 'القلعة', riyal: 1200 },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [narrow, setNarrow] = useState(() => window.innerWidth < 860);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = stageRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        setP(clamp(-r.top / total));
        setNarrow(window.innerWidth < 860);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const riyal = Math.round(p * 1250);
  const current = [...MILESTONES].reverse().find((m) => p >= m.at)!;
  const start = () => navigate('/login');

  return (
    <div className="lp" dir="rtl">
      <style>{CSS}</style>

      <header className="lp-nav">
        <a href="#top" className="lp-logo" aria-label="نماء">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <circle cx="16" cy="16" r="15" fill={C.coin} stroke={C.ink} strokeWidth="2" />
            <path d="M16 24v-9" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M16 17q-6 0-7-6q6 0 7 6M16 15q5-1 6-6q-5 0-6 6" fill={C.palm} />
          </svg>
          نماء
        </a>
        <nav className="lp-links">
          <a href="#how">كيف يعمل</a>
          <a href="#who">لمن نماء</a>
        </nav>
        <button className="lp-btn lp-btn-sm" onClick={start}>جرّب نماء</button>
      </header>

      {/* ---------- HERO: the village builds as you scroll ---------- */}
      <section id="top" ref={stageRef} className="lp-stage">
        <div className="lp-sticky" style={{ background: '#' + mix('F6C9B5', '8FD0EA', clamp(p * 1.6)).slice(1) }}>
          <Village p={p} narrow={narrow} />
          <div className="lp-hero-copy" style={{ opacity: 1 - clamp((p - 0.06) / 0.14), visibility: p > 0.2 ? 'hidden' : 'visible' }}>
            <h1>كل ريال يوفّره طفلك<br />يبني شيئاً في قريته.</h1>
            <p>نماء يحوّل المصروف والمهام والادخار إلى قرية يراها طفلك تكبر أمامه. مرّر للأسفل وشاهدها تُبنى.</p>
            <div className="lp-cta-row">
              <button className="lp-btn" onClick={start}>ابدأ التجربة مجاناً</button>
            </div>
          </div>

          <p className="lp-caption" style={{ opacity: clamp((p - 0.18) / 0.08) }} aria-hidden="true">{current.name}</p>
          <div className="lp-meter" aria-live="polite">
            <div className="lp-meter-top">
              <span>المدخرات</span>
              <strong>{riyal.toLocaleString('ar-SA')} ﷼</strong>
            </div>
            <div className="lp-bar"><i style={{ width: `${p * 100}%` }} /></div>
            <ol className="lp-steps">
              {MILESTONES.map((m) => (
                <li key={m.name} className={p >= m.at ? 'on' : ''} aria-current={m === current ? 'step' : undefined}>{m.name}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS (a real sequence) ---------- */}
      <section id="how" className="lp-how">
        <h2>ثلاث خطوات، كل أسبوع.</h2>
        <ol className="lp-flow">
          <li>
            <b>١</b>
            <h3>ولي الأمر يضع المهام والمصروف</h3>
            <p>ترتيب الغرفة، المذاكرة، مساعدة العائلة. لكل مهمة مكافأة نقدية أو نقاط.</p>
          </li>
          <li>
            <b>٢</b>
            <h3>الطفل ينجز ويقرّر</h3>
            <p>يصرف، أو يدّخر في حصالة لهدف يحبه، أو يستثمر في مشروع العائلة، أو يتبرّع.</p>
          </li>
          <li>
            <b>٣</b>
            <h3>القرية تكبر</h3>
            <p>الادخار يرفع البنك، الاستثمار يكبّر السوق، والتبرع يزرع الحقول. القلعة لمن يصبر.</p>
          </li>
        </ol>
      </section>

      {/* ---------- WHO ---------- */}
      <section id="who" className="lp-who">
        <div className="lp-who-col lp-kid">
          <h2>للطفل</h2>
          <ul>
            <li>حصالات بأهداف حقيقية وموعد استحقاق</li>
            <li>قرية خاصة به تتطوّر مع كل قرار مالي</li>
            <li>دوري عائلي أسبوعي مع إخوته</li>
            <li>متجر مكافآت يصرف فيه نقاطه</li>
          </ul>
        </div>
        <div className="lp-who-col lp-parent">
          <h2>لولي الأمر</h2>
          <ul>
            <li>تحويل المصروف ومتابعة كل عملية</li>
            <li>مهام بمكافآت ومواعيد تسليم</li>
            <li>مستشار ذكي يقترح مهاماً تناسب عمر طفلك</li>
            <li>تقارير شهرية عن الادخار والصرف</li>
          </ul>
        </div>
      </section>

      {/* ---------- FINAL CTA ---------- */}
      <section className="lp-final">
        <h2>ابدأ القرية الأولى اليوم.</h2>
        <p>جرّب نماء بحساب أب وابن تجريبيين، بدون تسجيل.</p>
        <button className="lp-btn lp-btn-light" onClick={start}>ادخل التجربة</button>
      </section>

      <footer className="lp-foot">
        <span>© {new Date().getFullYear()} نماء — فريق GOTL</span>
      </footer>
    </div>
  );
}

const CSS = `
.lp{--ink:${C.ink};--sky:${C.sky};--palm:${C.palm};--coin:${C.coin};--sand:${C.sand};
  background:#FBFDFC;color:var(--ink);min-height:100vh;overflow-x:clip}
.lp, .lp *{font-family:'IBM Plex Sans Arabic',system-ui,sans-serif !important}
.lp h1,.lp h2,.lp h3,.lp .lp-logo,.lp b,.lp .lp-meter strong{font-family:'Lalezar','IBM Plex Sans Arabic',sans-serif !important;font-weight:400;letter-spacing:0}

.lp-nav{position:fixed;inset:16px 16px auto 16px;z-index:50;display:flex;align-items:center;gap:24px;
  padding:10px 12px 10px 20px;background:#ffffffe6;border:3px solid var(--ink);border-radius:18px;
  box-shadow:4px 4px 0 var(--ink);max-width:1100px;margin:0 auto}
.lp-logo{display:flex;align-items:center;gap:8px;font-size:28px;color:var(--ink);text-decoration:none;line-height:1}
.lp-links{display:flex;gap:20px;margin-inline-start:auto}
.lp-links a{color:var(--ink);text-decoration:none;font-weight:600;font-size:16px}
.lp-links a:hover{text-decoration:underline;text-underline-offset:6px}

.lp-btn{background:var(--coin);color:var(--ink);border:3px solid var(--ink);border-radius:14px;
  padding:14px 26px;font-size:18px;font-weight:700;cursor:pointer;box-shadow:4px 4px 0 var(--ink);
  transition:transform .12s, box-shadow .12s}
.lp-btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}
.lp-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.lp-btn:focus-visible,.lp a:focus-visible{outline:3px solid var(--palm);outline-offset:3px}
.lp-btn-sm{padding:8px 16px;font-size:15px;box-shadow:3px 3px 0 var(--ink)}
.lp-btn-light{background:#fff}

.lp-stage{height:420vh;position:relative}
.lp-sticky{position:sticky;top:0;height:100vh;overflow:hidden}
.lp-scene{position:absolute;inset:0;width:100%;height:100%;display:block}
.lp-scene g{transition:transform .35s cubic-bezier(.3,1.5,.5,1),opacity .2s}
.lp-blades{animation:lpSpin 6s linear infinite}
@keyframes lpSpin{to{transform:rotate(360deg)}}

.lp-hero-copy{position:absolute;top:120px;right:max(24px,calc(50% - 550px));max-width:520px}
.lp-hero-copy h1{font-size:clamp(40px,6vw,76px);line-height:1.15;margin:0 0 18px;color:var(--ink)}
.lp-hero-copy p{font-size:clamp(17px,1.5vw,20px);line-height:1.8;max-width:42ch;margin:0 0 24px;font-weight:500}

.lp-caption{position:absolute;top:120px;right:max(24px,calc(50% - 550px));margin:0;font-family:'Lalezar',sans-serif !important;font-size:clamp(40px,6vw,76px);line-height:1.1;color:var(--ink);pointer-events:none}
.lp-meter{position:absolute;left:max(24px,calc(50% - 550px));top:120px;width:260px;background:#fff;
  border:3px solid var(--ink);border-radius:18px;padding:16px;box-shadow:4px 4px 0 var(--ink)}
.lp-meter-top{display:flex;justify-content:space-between;align-items:baseline;font-weight:600}
.lp-meter strong{font-size:30px;color:var(--palm)}
.lp-bar{height:12px;border:2px solid var(--ink);border-radius:99px;margin:10px 0 12px;overflow:hidden;background:var(--sand)}
.lp-bar i{display:block;height:100%;background:var(--coin)}
.lp-steps{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.lp-steps li{font-size:15px;font-weight:600;opacity:.4;padding-inline-start:22px;position:relative}
.lp-steps li::before{content:'';position:absolute;right:0;top:6px;width:12px;height:12px;border-radius:50%;border:2px solid var(--ink);background:#fff}
.lp-steps li.on{opacity:1}
.lp-steps li.on::before{background:var(--palm)}

.lp-how,.lp-who,.lp-final{max-width:1100px;margin:0 auto;padding:110px 24px}
.lp h2{font-size:clamp(34px,4.4vw,56px);line-height:1.2;margin:0 0 40px}
.lp-flow{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:3px solid var(--ink)}
.lp-flow li{padding:28px 0 0 28px}
.lp-flow li+li{border-inline-start:3px dashed #13294B55;padding-inline-start:28px}
.lp-flow b{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--coin);border:3px solid var(--ink);font-size:28px;line-height:1}
.lp-flow h3{font-size:26px;margin:18px 0 8px;line-height:1.3}
.lp-flow p{font-size:17px;line-height:1.8;margin:0;max-width:34ch}

.lp-who{display:grid;grid-template-columns:1.1fr .9fr;gap:28px;padding-top:0}
.lp-who-col{border:3px solid var(--ink);border-radius:24px;padding:36px}
.lp-kid{background:var(--sky);box-shadow:8px 8px 0 var(--ink)}
.lp-parent{background:#fff}
.lp-who-col h2{margin-bottom:20px}
.lp-who-col ul{margin:0;padding:0;list-style:none;display:grid;gap:14px}
.lp-who-col li{font-size:18px;font-weight:500;line-height:1.6;padding-inline-start:30px;position:relative}
.lp-who-col li::before{content:'';position:absolute;right:0;top:9px;width:14px;height:14px;border-radius:50%;background:var(--coin);border:2px solid var(--ink)}

.lp-final{text-align:center;background:var(--palm);color:#fff;border-radius:32px;margin-bottom:40px;padding:90px 24px}
.lp-final h2{margin-bottom:12px;color:#fff}
.lp-final p{font-size:19px;margin:0 0 28px}

.lp-foot{text-align:center;padding:28px;font-size:14px;opacity:.7}

@media (max-width:860px){
  .lp-links{display:none}
  .lp-nav{gap:12px;margin-inline-start:auto}
  .lp-hero-copy{top:96px;right:20px;left:20px;max-width:none}
  .lp-hero-copy p{display:none}
  .lp-caption{top:96px;right:20px}
  .lp-sticky{}
  .lp-scene{height:calc(100% - 130px)}
  .lp-meter{top:auto;bottom:20px;left:20px;right:20px;width:auto;padding:12px}
  .lp-steps{grid-auto-flow:column;gap:4px}
  .lp-steps li{font-size:11px;padding-inline-start:0;padding-top:16px;text-align:center}
  .lp-steps li::before{right:50%;transform:translateX(50%);top:0}
  .lp-flow{grid-template-columns:1fr}
  .lp-flow li,.lp-flow li+li{border:0;padding:28px 0 0}
  .lp-who{grid-template-columns:1fr}
  .lp-how,.lp-who,.lp-final{padding-top:72px;padding-bottom:72px}
  .lp-final{margin-inline:16px}
}
@media (prefers-reduced-motion:reduce){
  .lp-scene g{transition:none}
  .lp-blades{animation:none}
}
`;
