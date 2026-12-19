import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingVillage3D, { LANDING_MILESTONES } from '../components/landing/LandingVillage3D';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

interface DecisionTab {
  id: string;
  label: string;
  building: string;
  accent: string;
  tint: string;
  example: string;
  resultTitle: string;
  resultDesc: string;
  reward: string;
  progress: number;
  icon: 'bank' | 'market' | 'windmill' | 'palm';
}

const DECISIONS: DecisionTab[] = [
  {
    id: 'save',
    label: 'الادخار',
    building: 'القلعة والخزينة',
    accent: '#F4B63F',
    tint: '#FFF5DB',
    example: 'سالم يدّخر ٥٠ ريال من مصروفه في حصالة "الدراجة الجديدة"',
    resultTitle: 'ترتفع أبراج القلعة وتقترب الحصالة من هدفها',
    resultDesc: 'كل مبلغ يضعه طفلك في الحصالة الذكية يُحسب تلقائياً ويطوّر بيوت القرية ويقوّي القلعة.',
    reward: '+٥٠ نقطة ادخار',
    progress: 78,
    icon: 'bank',
  },
  {
    id: 'invest',
    label: 'الاستثمار',
    building: 'السوق العائلي',
    accent: '#D9534F',
    tint: '#FDECEB',
    example: 'خالد يساهم بـ ٨٠ ريال في مشروع العائلة بعائد ١٥٪',
    resultTitle: 'يكبر السوق وتظهر البسطات والمظلات الملونة',
    resultDesc: 'يتعلّم الطفل كيف تنمو الأموال عبر مشاريع عائلية حقيقية بإشراف ولي الأمر وعوائد واضحة.',
    reward: '+١٥٪ عائد متوقع',
    progress: 86,
    icon: 'market',
  },
  {
    id: 'tasks',
    label: 'المهام',
    building: 'طاحونة النشاط',
    accent: '#13294B',
    tint: '#E7F1FA',
    example: 'إتمام مهمة "ترتيب الغرفة والمذاكرة" وإرسال الإثبات للأب',
    resultTitle: 'تدور الطاحونة أسرع وتنزل المكافأة في الرصيد',
    resultDesc: 'يربط الطفل بين الجهد والمسؤولية والمكافأة المالية أو النقاط التي يصرفها في متجر المكافآت.',
    reward: '+٢٥ ريال مكافأة',
    progress: 92,
    icon: 'windmill',
  },
  {
    id: 'donate',
    label: 'التبرع',
    building: 'النخيل والحقول',
    accent: '#2E7D5B',
    tint: '#E6F5ED',
    example: 'التبرع بـ ٢٠ ريال لمبادرة سقيا الماء أو إفطار صائم',
    resultTitle: 'تنبت النخيل وتزهر الورود في أنحاء القرية',
    resultDesc: 'غرس قيمة العطاء منذ الصغر، حيث يتحوّل كل تبرع إلى حياة وخضرة ونقاط خير في دوري العائلة.',
    reward: '+٤٠ نقطة عطاء',
    progress: 70,
    icon: 'palm',
  },
];

function DecisionEmblem({ icon }: { icon: DecisionTab['icon'] }) {
  if (icon === 'bank') {
    return (
      <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
        <rect x="14" y="42" width="52" height="26" rx="4" fill="#F5E2BD" stroke="#13294B" strokeWidth="3.5" />
        <rect x="8" y="34" width="16" height="34" rx="3" fill="#F5E2BD" stroke="#13294B" strokeWidth="3.5" />
        <rect x="56" y="34" width="16" height="34" rx="3" fill="#F5E2BD" stroke="#13294B" strokeWidth="3.5" />
        <path d="M28 42 C28 24 52 24 52 42 Z" fill="#F4B63F" stroke="#13294B" strokeWidth="3.5" />
        <path d="M34 68 V54 A6 6 0 0 1 46 54 V68 Z" fill="#13294B" />
        <line x1="40" y1="24" x2="40" y2="11" stroke="#13294B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M40 12 L56 17 L40 22 Z" fill="#2E7D5B" stroke="#13294B" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (icon === 'market') {
    return (
      <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
        <rect x="14" y="36" width="52" height="32" rx="4" fill="#FFFBF2" stroke="#13294B" strokeWidth="3.5" />
        <path d="M10 36 H70 L64 20 H16 Z" fill="#F4B63F" stroke="#13294B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M22 20 V36 M34 20 V36 M46 20 V36 M58 20 V36" stroke="#D9534F" strokeWidth="6" />
        <rect x="24" y="48" width="32" height="20" rx="3" fill="#13294B" />
        <circle cx="40" cy="12" r="6" fill="#F4B63F" stroke="#13294B" strokeWidth="3" />
      </svg>
    );
  }
  if (icon === 'windmill') {
    return (
      <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
        <path d="M26 68 L34 28 H46 L54 68 Z" fill="#FFFBF2" stroke="#13294B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M32 28 L40 14 L48 28 Z" fill="#13294B" />
        <g className="lp-mini-spin" style={{ transformOrigin: '40px 34px' }}>
          <rect x="37" y="10" width="6" height="48" rx="2" fill="#F4B63F" stroke="#13294B" strokeWidth="2.5" />
          <rect x="16" y="31" width="48" height="6" rx="2" fill="#F4B63F" stroke="#13294B" strokeWidth="2.5" />
        </g>
        <circle cx="40" cy="34" r="5" fill="#13294B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
      <path d="M40 68 C42 52 38 40 41 28" stroke="#9A6338" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M41 28 Q22 20 14 34" stroke="#2E7D5B" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M41 28 Q60 20 68 34" stroke="#2E7D5B" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M41 28 Q26 12 20 16" stroke="#4EB375" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M41 28 Q56 12 62 16" stroke="#4EB375" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="36" cy="33" r="4" fill="#F4B63F" stroke="#13294B" strokeWidth="2" />
      <circle cx="46" cy="33" r="4" fill="#F4B63F" stroke="#13294B" strokeWidth="2" />
    </svg>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [p, setP] = useState(0);
  const [activeDecision, setActiveDecision] = useState<string>('save');

  // Scroll tracking for 3D diorama
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = clamp(-r.top / total);
      progressRef.current = next;
      setP(next);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scroll-reveal observer for lively lower sections
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const currentMilestone =
    [...LANDING_MILESTONES].reverse().find((m) => p >= m.at) ?? LANDING_MILESTONES[0];
  const riyal = Math.round(p * 1250);
  const heroCopyOpacity = 1 - clamp((p - 0.04) / 0.14);
  const stageBadgeOpacity = clamp((p - 0.12) / 0.1);
  const selectedDecision = DECISIONS.find((d) => d.id === activeDecision) ?? DECISIONS[0];

  const start = () => navigate('/login');

  return (
    <div className="lp" dir="rtl">
      <style>{CSS}</style>

      {/* ---------- FLOATING STORYBOOK NAVBAR ---------- */}
      <header className="lp-nav">
        <a href="#top" className="lp-logo" aria-label="نماء">
          <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
            <circle cx="16" cy="16" r="14.5" fill="#F4B63F" stroke="#13294B" strokeWidth="2.5" />
            <path d="M16 24v-9" stroke="#13294B" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M16 17q-6 0-7-6q6 0 7 6M16 15q5-1 6-6q-5 0-6 6" fill="#2E7D5B" />
          </svg>
          نماء
        </a>
        <nav className="lp-links">
          <a href="#decisions">قرارات القرية</a>
          <a href="#how">كيف يعمل</a>
          <a href="#who">لمن نماء</a>
        </nav>
        <button className="lp-btn lp-btn-sm" onClick={start}>جرّب نماء</button>
      </header>

      {/* ---------- HERO: BLENDER 3D SCROLL-DRIVEN VILLAGE ---------- */}
      <section id="top" ref={stageRef} className="lp-stage">
        <div className="lp-sticky">
          <LandingVillage3D progressRef={progressRef} />

          {/* Initial Hero Copy — sits over open upper-right sky, glides out smoothly as you scroll */}
          <div
            className="lp-hero-copy"
            style={{
              opacity: heroCopyOpacity,
              transform: `translateY(${-clamp((p - 0.04) / 0.14) * 32}px)`,
              pointerEvents: heroCopyOpacity < 0.1 ? 'none' : 'auto',
            }}
          >
            <h1>
              كل ريال يوفّره طفلك
              <br />
              يبني قريته ثلاثية الأبعاد.
            </h1>
            <p>
              من بذرة صغيرة تنبت مع شروق الشمس، إلى بيوت تتطوّر وسوق وطاحونة وقلعة كاملة. مرّر للأسفل وشاهد القرية تنمو أمامك.
            </p>
            <div className="lp-cta-row">
              <button className="lp-btn" onClick={start}>ابدأ التجربة مجاناً</button>
              <a href="#decisions" className="lp-btn lp-btn-ghost">اكتشف كيف تعمل</a>
            </div>
          </div>

          {/* Live Stage Story Pill (appears top-right once hero headline fades so the 3D scene breathes) */}
          <div
            className="lp-stage-pill"
            style={{
              opacity: stageBadgeOpacity,
              transform: `translateY(${(1 - stageBadgeOpacity) * 14}px)`,
            }}
            aria-live="polite"
          >
            <span className="lp-stage-dot" />
            <div>
              <strong>{currentMilestone.name}</strong>
              <small>{currentMilestone.caption}</small>
            </div>
          </div>

          {/* Scroll cue at very top */}
          <div
            className="lp-scroll-cue"
            style={{ opacity: 1 - clamp(p / 0.08) }}
            aria-hidden="true"
          >
            <span>مرّر للأسفل لتنمو القرية</span>
            <i className="lp-scroll-arrow">↓</i>
          </div>

          {/* Mobile-only compact savings strip (desktop uses the real 3D mountain billboard!) */}
          <div className="lp-mob-meter" aria-live="polite">
            <div className="lp-mob-top">
              <span>{currentMilestone.name}</span>
              <strong>{riyal.toLocaleString('ar-SA')} ريال</strong>
            </div>
            <div className="lp-mob-bar">
              <i style={{ width: `${p * 100}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- STORYBOOK HILL WAVE TRANSITION ---------- */}
      <div className="lp-wave-wrap" aria-hidden="true">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none" className="lp-wave">
          <path d="M0,45 C260,115 540,0 820,60 C1080,115 1290,28 1440,52 L1440,110 L0,110 Z" fill="#FBF9F2" />
        </svg>
      </div>

      {/* ---------- SECTION 1: INTERACTIVE VILLAGE DECISIONS ---------- */}
      <section id="decisions" className="lp-sec lp-decisions">
        <div className="lp-sec-head" data-reveal>
          <h2>كل قرار مالي يحرّك قريتك.</h2>
          <p>اضغط على أي قرار وشاهد كيف يتعلّم طفلك أثر اختياراته اليومية بشكل فوري وملموس.</p>
        </div>

        <div className="lp-dec-tabs" role="tablist" aria-label="قرارات القرية" data-reveal>
          {DECISIONS.map((d) => {
            const active = d.id === activeDecision;
            return (
              <button
                key={d.id}
                role="tab"
                aria-selected={active}
                className={`lp-dec-tab ${active ? 'active' : ''}`}
                style={active ? { background: d.accent, color: d.accent === '#13294B' || d.accent === '#2E7D5B' || d.accent === '#D9534F' ? '#FFFFFF' : '#13294B' } : undefined}
                onClick={() => setActiveDecision(d.id)}
              >
                <span>{d.label}</span>
                <small>{d.building}</small>
              </button>
            );
          })}
        </div>

        <div
          key={selectedDecision.id}
          className="lp-dec-stage"
          style={{ background: selectedDecision.tint }}
          data-reveal
        >
          <div className="lp-dec-visual">
            <div className="lp-dec-badge" style={{ background: selectedDecision.accent, color: selectedDecision.accent === '#F4B63F' ? '#13294B' : '#FFFFFF' }}>
              {selectedDecision.reward}
            </div>
            <div className="lp-dec-emblem-box">
              <DecisionEmblem icon={selectedDecision.icon} />
            </div>
            <div className="lp-dec-meter">
              <div className="lp-dec-meter-head">
                <span>تطوّر {selectedDecision.building}</span>
                <strong>{selectedDecision.progress}٪</strong>
              </div>
              <div className="lp-dec-track">
                <i style={{ width: `${selectedDecision.progress}%`, background: selectedDecision.accent }} />
              </div>
            </div>
          </div>

          <div className="lp-dec-copy">
            <div className="lp-dec-scenario">
              <span>مثال واقعي</span>
              <p>{selectedDecision.example}</p>
            </div>
            <h3>{selectedDecision.resultTitle}</h3>
            <p className="lp-dec-desc">{selectedDecision.resultDesc}</p>
            <button className="lp-btn lp-btn-sm" onClick={start}>جرّبها داخل القرية</button>
          </div>
        </div>
      </section>

      {/* ---------- SECTION 2: HOW IT WORKS (ANIMATED 3-STEP WEEKLY LOOP) ---------- */}
      <section id="how" className="lp-sec lp-how">
        <div className="lp-sec-head" data-reveal>
          <h2>ثلاث خطوات، كل أسبوع.</h2>
          <p>روتين عائلي بسيط يبني عادة مالية حقيقية بدون ملل أو محاضرات.</p>
        </div>

        <ol className="lp-flow">
          <li data-reveal style={{ transitionDelay: '0ms' }}>
            <div className="lp-step-top">
              <b>١</b>
              <span className="lp-step-tag">دور ولي الأمر</span>
            </div>
            <h3>تضع المهام والمصروف</h3>
            <p>ترتيب الغرفة، المذاكرة، أو مساعدة العائلة — تحدّد لكل مهمة مكافأة نقدية أو نقاط وموعد تسليم.</p>
          </li>
          <li data-reveal style={{ transitionDelay: '110ms' }}>
            <div className="lp-step-top">
              <b>٢</b>
              <span className="lp-step-tag">دور الطفل</span>
            </div>
            <h3>ينجز ويقرّر بذكاء</h3>
            <p>يوزّع رصيده بحرية بين الصرف اليومي، الحصالة الذكية، الاستثمار العائلي، أو مبادرات التبرع.</p>
          </li>
          <li data-reveal style={{ transitionDelay: '220ms' }}>
            <div className="lp-step-top">
              <b>٣</b>
              <span className="lp-step-tag">الأثر المباشر</span>
            </div>
            <h3>القرية تنمو وتكبر</h3>
            <p>مع كل قرار واعٍ تتحوّل البيوت والأبراج في القرية ثلاثية الأبعاد، ويتقدّم الطفل في دوري العائلة.</p>
          </li>
        </ol>
      </section>

      {/* ---------- SECTION 3: LIVELY SPLIT SHOWCASE (KID / PARENT) ---------- */}
      <section id="who" className="lp-sec lp-who">
        <div className="lp-who-col lp-kid" data-reveal style={{ transitionDelay: '0ms' }}>
          <div className="lp-who-head">
            <h2>للطفل</h2>
            <span className="lp-who-chip">تجربة ممتعة</span>
          </div>
          <ul>
            <li>حصالات ذكية بأهداف حقيقية وموعد استحقاق</li>
            <li>قرية ثلاثية الأبعاد تتطوّر مع كل قرار مالي</li>
            <li>دوري عائلي أسبوعي وتحديات مع إخوته</li>
            <li>متجر مكافآت يصرف فيه نقاط الإنجاز والعطاء</li>
          </ul>

          {/* Animated mini storybook preview card */}
          <div className="lp-mini-card">
            <div className="lp-mini-row">
              <strong>حصالة الدراجة الجديدة</strong>
              <span className="lp-mini-val">٣٠٠ / ٤٠٠ ريال</span>
            </div>
            <div className="lp-mini-track">
              <i style={{ width: '75%' }} />
            </div>
            <div className="lp-mini-podium">
              <span className="lp-podium-1">١. سالم — ٩٢ نقطة</span>
              <span className="lp-podium-2">٢. خالد — ٨٤ نقطة</span>
            </div>
          </div>
        </div>

        <div className="lp-who-col lp-parent" data-reveal style={{ transitionDelay: '120ms' }}>
          <div className="lp-who-head">
            <h2>لولي الأمر</h2>
            <span className="lp-who-chip lp-chip-gold">إشراف كامل</span>
          </div>
          <ul>
            <li>تحويل المصروف ومتابعة كل عملية بلحظتها</li>
            <li>إنشاء مهام ومشاريع استثمارية عائلية مخصّصة</li>
            <li>مستشار ذكي يقترح مهاماً تناسب عمر كل طفل</li>
            <li>تقارير شهرية واضحة للادخار والصرف والتبرع</li>
          </ul>

          {/* Animated mini AI coach card */}
          <div className="lp-mini-card lp-mini-coach">
            <div className="lp-mini-row">
              <strong>اقتراح المستشار الذكي</strong>
              <span className="lp-mini-tag">لعمر ١٠ سنوات</span>
            </div>
            <p className="lp-coach-quote">
              "جرّب تحدي ادخار ٢٠٪ من مصروف هذا الأسبوع مع مكافأة مضاعفة للقلعة."
            </p>
            <div className="lp-coach-bars">
              <span>ادخار ٥٢٪</span>
              <span>استثمار ٢٨٪</span>
              <span>تبرع ٢٠٪</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- SECTION 4: SAFE SANDBOX HIGHLIGHTS ---------- */}
      <section className="lp-sec lp-sandbox-strip" data-reveal>
        <div className="lp-sand-item">
          <strong>بدون تسجيل حساب</strong>
          <p>ادخل فوراً بحساب ولي أمر أو ابن تجريبي واستكشف كل الصفحات.</p>
        </div>
        <div className="lp-sand-item">
          <strong>بيئة معزولة لك وحدك</strong>
          <p>تعديلاتك محفوظة على متصفحك فقط ولا تتعارض مع أي زائر آخر.</p>
        </div>
        <div className="lp-sand-item">
          <strong>إعادة ضبط بضغطة واحدة</strong>
          <p>جرّب المهام والدوري والتحويلات بحرية وأعِد البيانات الأصلية متى شئت.</p>
        </div>
      </section>

      {/* ---------- SECTION 5: VIBRANT FINAL CTA ---------- */}
      <section className="lp-sec lp-final-wrap" data-reveal>
        <div className="lp-final">
          <div className="lp-float-coin lp-fc-1" aria-hidden="true">﷼</div>
          <div className="lp-float-coin lp-fc-2" aria-hidden="true">★</div>
          <h2>ابدأ القرية الأولى اليوم.</h2>
          <p>جرّب نماء الآن بحساب أب وابن تجريبيين، وشاهد الفرق في دقائق.</p>
          <div className="lp-final-actions">
            <button className="lp-btn lp-btn-light" onClick={start}>ادخل التجربة الآن</button>
            <a href="#top" className="lp-btn lp-btn-outline">شاهد بناء القرية من جديد ↑</a>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <span>© {new Date().getFullYear()} نماء — فريق GOTL</span>
      </footer>
    </div>
  );
}

const CSS = `
.lp{
  --ink:#13294B;
  --sky:#CDEBF5;
  --palm:#2E7D5B;
  --coin:#F4B63F;
  --sand:#F7E7C6;
  --coral:#D9534F;
  --cream:#FBF9F2;
  background:var(--cream);
  color:var(--ink);
  min-height:100vh;
  overflow-x:clip;
}
.lp, .lp *{font-family:'IBM Plex Sans Arabic',system-ui,sans-serif !important}
.lp h1,.lp h2,.lp h3,.lp .lp-logo,.lp b,.lp .lp-stage-pill strong,.lp .lp-mob-top strong,.lp .lp-dec-meter-head strong{
  font-family:'Lalezar','IBM Plex Sans Arabic',sans-serif !important;
  font-weight:400;
  letter-spacing:0;
}

/* Navbar */
.lp-nav{
  position:fixed;inset:16px 16px auto 16px;z-index:60;
  display:flex;align-items:center;gap:24px;
  padding:10px 14px 10px 20px;
  background:#ffffffeb;backdrop-filter:blur(10px);
  border:3px solid var(--ink);border-radius:18px;
  box-shadow:4px 4px 0 var(--ink);
  max-width:1120px;margin:0 auto;
}
.lp-logo{display:flex;align-items:center;gap:9px;font-size:28px;color:var(--ink);text-decoration:none;line-height:1}
.lp-links{display:flex;gap:22px;margin-inline-start:auto}
.lp-links a{color:var(--ink);text-decoration:none;font-weight:600;font-size:15px;transition:color .15s}
.lp-links a:hover{color:var(--palm);text-decoration:underline;text-underline-offset:6px}

/* Storybook Buttons */
.lp-btn{
  background:var(--coin);color:var(--ink);
  border:3px solid var(--ink);border-radius:14px;
  padding:13px 26px;font-size:17px;font-weight:700;cursor:pointer;
  box-shadow:4px 4px 0 var(--ink);text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;
  transition:transform .14s cubic-bezier(.3,1.5,.5,1), box-shadow .14s;
}
.lp-btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}
.lp-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.lp-btn:focus-visible,.lp a:focus-visible{outline:3px solid var(--palm);outline-offset:3px}
.lp-btn-sm{padding:8px 18px;font-size:15px;box-shadow:3px 3px 0 var(--ink)}
.lp-btn-ghost{background:#ffffffea;color:var(--ink)}
.lp-btn-light{background:#fff;color:var(--ink)}
.lp-btn-outline{background:transparent;color:#fff;border-color:#fff;box-shadow:4px 4px 0 rgba(19,41,75,.35)}
.lp-btn-outline:hover{background:rgba(255,255,255,.12);box-shadow:6px 6px 0 rgba(19,41,75,.45)}

/* 3D Scroll Hero Stage */
.lp-stage{height:440vh;position:relative}
.lp-sticky{position:sticky;top:0;height:100vh;overflow:hidden;background:#647EA8}
.lp-canvas-wrap{position:absolute;inset:0;width:100%;height:100%}

.lp-hero-copy{
  position:absolute;top:106px;right:max(24px,calc(50% - 560px));
  max-width:500px;z-index:20;
  background:rgba(255,253,247,.84);backdrop-filter:blur(10px);
  border:3px solid var(--ink);border-radius:24px;
  padding:24px 26px;box-shadow:6px 6px 0 var(--ink);
  transition:opacity .2s ease-out;
}
.lp-hero-copy h1{font-size:clamp(34px,4.2vw,54px);line-height:1.18;margin:0 0 12px;color:var(--ink)}
.lp-hero-copy p{font-size:clamp(15px,1.25vw,17px);line-height:1.75;margin:0 0 20px;font-weight:500;color:#223a5e}
.lp-cta-row{display:flex;flex-wrap:wrap;gap:12px}

.lp-stage-pill{
  position:absolute;top:98px;right:max(24px,calc(50% - 560px));z-index:20;
  display:flex;align-items:center;gap:12px;
  background:#ffffffeb;backdrop-filter:blur(10px);
  border:3px solid var(--ink);border-radius:18px;
  padding:10px 18px;box-shadow:4px 4px 0 var(--ink);
  pointer-events:none;transition:opacity .25s, transform .25s;
}
.lp-stage-dot{
  width:14px;height:14px;border-radius:50%;background:var(--palm);
  border:2.5px solid var(--ink);flex-shrink:0;
  box-shadow:0 0 0 4px rgba(46,125,91,.22);
}
.lp-stage-pill strong{display:block;font-size:24px;line-height:1.1;color:var(--ink)}
.lp-stage-pill small{display:block;font-size:13px;font-weight:600;color:#2c4d6e}

.lp-scroll-cue{
  position:absolute;bottom:24px;left:50%;transform:translateX(-50%);z-index:20;
  display:flex;align-items:center;gap:10px;
  background:#13294Be6;color:#FFFDF7;
  padding:10px 20px;border-radius:99px;border:2.5px solid #F4B63F;
  font-size:14px;font-weight:700;pointer-events:none;
  box-shadow:0 8px 24px rgba(19,41,75,.28);
  transition:opacity .25s;
}
.lp-scroll-arrow{
  font-style:normal;color:#F4B63F;font-size:18px;
  animation:lpBounce 1.4s ease-in-out infinite;
}
@keyframes lpBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}

.lp-mob-meter{display:none}

/* Wave Transition */
.lp-wave-wrap{position:relative;margin-top:-72px;z-index:15;line-height:0;pointer-events:none}
.lp-wave{width:100%;height:74px;display:block}

/* Shared Section Layout + Scroll Reveal Motion */
.lp-sec{max-width:1120px;margin:0 auto;padding:88px 24px;scroll-margin-top:96px}
.lp-sec-head{margin-bottom:40px}
.lp h2{font-size:clamp(34px,4.2vw,54px);line-height:1.18;margin:0 0 12px;color:var(--ink)}
.lp-sec-head p{font-size:18px;line-height:1.75;color:#304b6d;margin:0;max-width:56ch;font-weight:500}

[data-reveal]{
  opacity:0;
  transform:translateY(28px) scale(.985);
  transition:opacity .65s cubic-bezier(.22,1,.36,1), transform .65s cubic-bezier(.22,1,.36,1);
}
[data-reveal].is-in{opacity:1;transform:translateY(0) scale(1)}

/* Section 1: Interactive Decision Explorer */
.lp-dec-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px}
.lp-dec-tab{
  background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:18px;
  padding:16px 14px;text-align:right;cursor:pointer;
  box-shadow:4px 4px 0 var(--ink);
  transition:transform .16s cubic-bezier(.3,1.5,.5,1), box-shadow .16s, background .2s;
}
.lp-dec-tab:hover{transform:translate(-2px,-3px);box-shadow:6px 6px 0 var(--ink)}
.lp-dec-tab span{display:block;font-size:20px;font-weight:700;margin-bottom:2px}
.lp-dec-tab small{display:block;font-size:13px;opacity:.8;font-weight:600}
.lp-dec-tab.active{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}

.lp-dec-stage{
  display:grid;grid-template-columns:.92fr 1.08fr;gap:32px;align-items:center;
  border:3px solid var(--ink);border-radius:28px;padding:34px;
  box-shadow:8px 8px 0 var(--ink);
  animation:lpStagePop .38s cubic-bezier(.22,1,.36,1);
}
@keyframes lpStagePop{from{opacity:.4;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}

.lp-dec-visual{
  background:#fff;border:3px solid var(--ink);border-radius:22px;padding:24px;
  box-shadow:5px 5px 0 var(--ink);display:grid;gap:18px;justify-items:center;
}
.lp-dec-badge{
  padding:6px 16px;border-radius:99px;border:2.5px solid var(--ink);
  font-weight:700;font-size:14px;box-shadow:2px 2px 0 var(--ink);
}
.lp-dec-emblem-box{
  width:116px;height:116px;border-radius:26px;background:var(--cream);
  border:3px solid var(--ink);display:grid;place-items:center;
  animation:lpBob 3.4s ease-in-out infinite;
}
@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.lp-mini-spin{animation:lpSpinSlow 7s linear infinite}
@keyframes lpSpinSlow{to{transform:rotate(360deg)}}

.lp-dec-meter{width:100%}
.lp-dec-meter-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;font-size:14px;font-weight:700}
.lp-dec-meter-head strong{font-size:24px;color:var(--palm)}
.lp-dec-track{height:16px;background:var(--sand);border:2.5px solid var(--ink);border-radius:99px;overflow:hidden}
.lp-dec-track i{display:block;height:100%;border-radius:99px;transition:width .55s cubic-bezier(.22,1,.36,1)}

.lp-dec-scenario{
  background:#fff;border:2.5px dashed var(--ink);border-radius:16px;padding:12px 16px;margin-bottom:18px;
}
.lp-dec-scenario span{
  display:inline-block;background:var(--coin);color:var(--ink);font-size:12px;font-weight:700;
  padding:2px 10px;border-radius:99px;border:2px solid var(--ink);margin-bottom:6px;
}
.lp-dec-scenario p{margin:0;font-size:15px;font-weight:600;color:var(--ink)}
.lp-dec-copy h3{font-size:clamp(26px,2.8vw,34px);line-height:1.25;margin:0 0 10px}
.lp-dec-desc{font-size:17px;line-height:1.8;margin:0 0 22px;color:#294162;font-weight:500}

/* Section 2: 3-Step Flow */
.lp-how{padding-top:44px}
.lp-flow{
  list-style:none;padding:0;margin:0;
  display:grid;grid-template-columns:repeat(3,1fr);gap:22px;
}
.lp-flow li{
  background:#fff;border:3px solid var(--ink);border-radius:24px;padding:28px;
  box-shadow:6px 6px 0 var(--ink);position:relative;
  transition:transform .2s cubic-bezier(.3,1.5,.5,1), box-shadow .2s, opacity .65s, transform .65s;
}
.lp-flow li:hover{transform:translate(-3px,-5px) !important;box-shadow:9px 9px 0 var(--ink)}
.lp-step-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.lp-flow b{
  display:inline-grid;place-items:center;width:54px;height:54px;border-radius:50%;
  background:var(--coin);border:3px solid var(--ink);font-size:28px;line-height:1;
  box-shadow:3px 3px 0 var(--ink);
}
.lp-step-tag{
  background:var(--sky);color:var(--ink);border:2px solid var(--ink);
  border-radius:99px;padding:4px 12px;font-size:12px;font-weight:700;
}
.lp-flow h3{font-size:27px;margin:0 0 10px;line-height:1.25}
.lp-flow p{font-size:16px;line-height:1.8;margin:0;color:#304b6d;font-weight:500}

/* Section 3: Who Showcase with Mini Interactive Widgets */
.lp-who{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding-top:32px}
.lp-who-col{
  border:3px solid var(--ink);border-radius:28px;padding:34px;
  box-shadow:8px 8px 0 var(--ink);display:flex;flex-direction:column;
}
.lp-kid{background:var(--sky)}
.lp-parent{background:#FFF6E0}
.lp-who-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.lp-who-head h2{margin:0}
.lp-who-chip{
  background:#fff;border:2.5px solid var(--ink);border-radius:99px;
  padding:5px 14px;font-size:13px;font-weight:700;box-shadow:2px 2px 0 var(--ink);
}
.lp-chip-gold{background:var(--coin)}
.lp-who-col ul{margin:0 0 24px;padding:0;list-style:none;display:grid;gap:13px}
.lp-who-col li{font-size:17px;font-weight:600;line-height:1.6;padding-inline-start:28px;position:relative}
.lp-who-col li::before{
  content:'';position:absolute;right:0;top:8px;width:14px;height:14px;
  border-radius:50%;background:var(--coin);border:2.5px solid var(--ink);
}

.lp-mini-card{
  margin-top:auto;background:#fff;border:3px solid var(--ink);border-radius:20px;
  padding:18px 20px;box-shadow:4px 4px 0 var(--ink);
}
.lp-mini-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:15px}
.lp-mini-val{color:var(--palm);font-weight:700;font-size:14px}
.lp-mini-tag{background:var(--sky);border:2px solid var(--ink);border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700}
.lp-mini-track{height:14px;background:var(--sand);border:2px solid var(--ink);border-radius:99px;overflow:hidden;margin-bottom:12px}
.lp-mini-track i{display:block;height:100%;background:linear-gradient(90deg,#2E7D5B,#F4B63F);border-radius:99px}
.lp-mini-podium{display:flex;gap:8px;flex-wrap:wrap;font-size:13px;font-weight:700}
.lp-podium-1{background:#FFF3CC;border:2px solid var(--ink);border-radius:10px;padding:4px 10px}
.lp-podium-2{background:#F1F5F9;border:2px solid var(--ink);border-radius:10px;padding:4px 10px}
.lp-coach-quote{margin:0 0 12px;font-size:14px;line-height:1.7;color:#274060;font-weight:600}
.lp-coach-bars{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700}
.lp-coach-bars span{background:#E6F5ED;border:2px solid var(--ink);border-radius:99px;padding:3px 10px}

/* Section 4: Safe Sandbox Strip */
.lp-sandbox-strip{
  padding-top:20px;padding-bottom:24px;
  display:grid;grid-template-columns:repeat(3,1fr);gap:18px;
}
.lp-sand-item{
  background:#fff;border:3px solid var(--ink);border-radius:20px;padding:20px 22px;
  box-shadow:5px 5px 0 var(--ink);
}
.lp-sand-item strong{display:block;font-size:18px;margin-bottom:6px;color:var(--ink)}
.lp-sand-item p{margin:0;font-size:15px;line-height:1.7;color:#355174;font-weight:500}

/* Section 5: Final CTA */
.lp-final-wrap{padding-top:36px;padding-bottom:60px}
.lp-final{
  position:relative;overflow:hidden;text-align:center;
  background:var(--palm);color:#fff;
  border:3px solid var(--ink);border-radius:32px;
  padding:74px 28px;box-shadow:9px 9px 0 var(--ink);
}
.lp-final h2{color:#fff;margin-bottom:10px}
.lp-final p{font-size:19px;margin:0 0 28px;opacity:.95;font-weight:500}
.lp-final-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}

.lp-float-coin{
  position:absolute;width:62px;height:62px;border-radius:50%;
  background:var(--coin);color:var(--ink);border:3px solid var(--ink);
  display:grid;place-items:center;font-size:28px;font-weight:700;
  box-shadow:4px 4px 0 var(--ink);pointer-events:none;
  animation:lpBob 3.6s ease-in-out infinite;
}
.lp-fc-1{top:26px;right:40px}
.lp-fc-2{bottom:26px;left:44px;animation-delay:1.2s}

.lp-foot{text-align:center;padding:24px 20px 36px;font-size:14px;font-weight:600;color:#415c7e}

/* Mobile Responsive */
@media (max-width:900px){
  .lp-links{display:none}
  .lp-nav{gap:12px}
  .lp-hero-copy{
    top:88px;right:16px;left:16px;max-width:none;padding:18px 20px;
  }
  .lp-hero-copy p{font-size:14px;margin-bottom:14px}
  .lp-stage-pill{top:88px;right:16px;padding:8px 14px}
  .lp-stage-pill strong{font-size:20px}
  .lp-scroll-cue{bottom:108px;font-size:13px;padding:8px 16px}
  .lp-mob-meter{
    display:block;position:absolute;bottom:28px;left:16px;right:16px;z-index:25;
    background:#fffffff0;border:3px solid var(--ink);border-radius:16px;
    padding:10px 14px;box-shadow:4px 4px 0 var(--ink);
  }
  .lp-wave-wrap{margin-top:-24px}
  .lp-wave{height:40px}
  .lp-mob-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;font-size:14px;font-weight:700}
  .lp-mob-top strong{font-size:22px;color:var(--palm)}
  .lp-mob-bar{height:10px;background:var(--sand);border:2px solid var(--ink);border-radius:99px;overflow:hidden}
  .lp-mob-bar i{display:block;height:100%;background:linear-gradient(90deg,#2E7D5B,#F4B63F)}

  .lp-sec{padding:64px 18px}
  .lp-dec-tabs{grid-template-columns:repeat(2,1fr)}
  .lp-dec-stage{grid-template-columns:1fr;padding:22px}
  .lp-flow,.lp-who,.lp-sandbox-strip{grid-template-columns:1fr}
  .lp-fc-1,.lp-fc-2{display:none}
}

@media (prefers-reduced-motion:reduce){
  [data-reveal]{opacity:1;transform:none;transition:none}
  .lp-scroll-arrow,.lp-dec-emblem-box,.lp-mini-spin,.lp-float-coin{animation:none}
}
`;
