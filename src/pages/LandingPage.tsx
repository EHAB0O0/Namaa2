import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingVillage3D, { LANDING_MILESTONES } from '../components/landing/LandingVillage3D';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

interface DecisionTab {
  id: string;
  label: string;
  building: string;
  accent: string;
  tintDay: string;
  tintNight: string;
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
    tintDay: '#FFF5DB',
    tintNight: '#172844',
    example: 'سالم يودِع ٥٠ ريالاً من مصروفه الأسبوعي في حصالة «الدراجة الجديدة»',
    resultTitle: 'ترتفع أبراج القلعة وتقترب الحصالة من حلمه',
    resultDesc:
      'يتعلّم طفلك معنى الصبر والهدف الواضح؛ كل ريال يدّخره يتحوّل أمام عينيه إلى أبراج وأسوار تحمي قريته.',
    reward: '+٥٠ نقطة ادخار',
    progress: 78,
    icon: 'bank',
  },
  {
    id: 'invest',
    label: 'الاستثمار',
    building: 'السوق العائلي',
    accent: '#D9534F',
    tintDay: '#FDECEB',
    tintNight: '#281A2E',
    example: 'خالد يشارك بـ ٨٠ ريالاً في مشروع عائلي بعائد متوقّع ١٥٪',
    resultTitle: 'ينتعش السوق وتفتح بسطات ومظلات جديدة',
    resultDesc:
      'تجربة عملية آمنة تُعرّف الطفل كيف تنمو المدخرات بالاستثمار الذكي تحت إشراف ولي الأمر وبأرقام حقيقية.',
    reward: '+١٥٪ عائد متوقّع',
    progress: 86,
    icon: 'market',
  },
  {
    id: 'tasks',
    label: 'المهام',
    building: 'طاحونة النشاط',
    accent: '#2B6CB0',
    tintDay: '#E7F1FA',
    tintNight: '#122642',
    example: 'إتمام مهمة «ترتيب الغرفة والمذاكرة» ورفع الإثبات لموافقة الأب',
    resultTitle: 'تدور الطاحونة أسرع وتنزل المكافأة في المحفظة',
    resultDesc:
      'يربط الطفل بين الاجتهاد والمسؤولية والدخل، فتصبح المهام اليومية عادة ممتعة بدل أن تكون واجباً ثقيلاً.',
    reward: '+٢٥ ريال مكافأة',
    progress: 92,
    icon: 'windmill',
  },
  {
    id: 'donate',
    label: 'العطاء',
    building: 'النخيل والحقول',
    accent: '#2E7D5B',
    tintDay: '#E6F5ED',
    tintNight: '#112E2D',
    example: 'المساهمة بـ ٢٠ ريالاً في مبادرة سقيا الماء أو إفطار صائم',
    resultTitle: 'تنبت النخيل وتزهر الورود على ضفاف النهر',
    resultDesc:
      'نغرس البركة وحب الخير منذ الصغر؛ كل تبرع يُحيي الطبيعة في قريته ويمنحه نقاط عطاء عالية في دوري العائلة.',
    reward: '+٤٠ نقطة عطاء',
    progress: 72,
    icon: 'palm',
  },
];

const RAIN_DROPS = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: ((i * 29 + 5) % 94) + 3,
  delay: (i % 9) * 0.24,
  dur: 1.45 + (i % 5) * 0.28,
  kind: i % 3 === 0 ? 'coin' : i % 3 === 1 ? 'leaf' : 'spark',
  size: 16 + (i % 5) * 5,
  depth: i % 3 === 2 ? 0.65 : 1,
}));

function DecisionEmblem({ icon }: { icon: DecisionTab['icon'] }) {
  if (icon === 'bank') {
    return (
      <svg viewBox="0 0 80 80" width="78" height="78" aria-hidden="true">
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
      <svg viewBox="0 0 80 80" width="78" height="78" aria-hidden="true">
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
      <svg viewBox="0 0 80 80" width="78" height="78" aria-hidden="true">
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
    <svg viewBox="0 0 80 80" width="78" height="78" aria-hidden="true">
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
  const [isNight, setIsNight] = useState(false);
  const [activeDecision, setActiveDecision] = useState<string>('save');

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
      { threshold: 0.02, rootMargin: '0px 0px 40px 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const currentMilestone =
    [...LANDING_MILESTONES].reverse().find((m) => p >= m.at) ?? LANDING_MILESTONES[0];
  const riyal = Math.round(p * 1250);
  const heroCopyOpacity = 1 - clamp((p - 0.04) / 0.14);
  const hudFadeOut = 1 - clamp((p - 0.72) / 0.08);
  const stageBadgeOpacity = clamp((p - 0.12) / 0.1) * hudFadeOut;
  // Cinematic transition portal kicks in smoothly at p: 0.78..1.0
  const portalT = clamp((p - 0.78) / 0.22);
  const selectedDecision = DECISIONS.find((d) => d.id === activeDecision) ?? DECISIONS[0];

  const start = () => navigate('/login');

  return (
    <div className={`lp ${isNight ? 'lp-night' : 'lp-day'}`} dir="rtl">
      <style>{CSS}</style>

      {/* ---------- SOLID CRISP STORYBOOK NAVBAR ---------- */}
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
          <a href="#how">كيف تعمل</a>
          <a href="#who">للطفل والأب</a>
        </nav>

        <div className="lp-nav-actions">
          <button
            type="button"
            className="lp-theme-btn"
            onClick={() => setIsNight((v) => !v)}
            aria-label={isNight ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
          >
            <span className="lp-theme-ico" aria-hidden="true">{isNight ? '☀️' : '🌙'}</span>
            <span>{isNight ? 'النهار' : 'الليل'}</span>
          </button>
          <button className="lp-btn lp-btn-sm" onClick={start}>جرّب نماء</button>
        </div>
      </header>

      {/* ---------- HERO: BLENDER 3D SCROLL-DRIVEN VILLAGE ---------- */}
      <section id="top" ref={stageRef} className="lp-stage">
        <div className="lp-sticky">
          <LandingVillage3D progressRef={progressRef} isNight={isNight} />

          {/* Initial Hero Story Card — crisp solid storybook card over open right sky */}
          <div
            className="lp-hero-copy"
            style={{
              opacity: heroCopyOpacity,
              transform: `translateY(${-clamp((p - 0.04) / 0.14) * 32}px)`,
              pointerEvents: heroCopyOpacity < 0.1 ? 'none' : 'auto',
            }}
          >
            <span className="lp-hero-kicker">
              {isNight ? '🌙 تحت سماء القمر والنجوم' : '☀️ من بذرة صغيرة إلى مملكة'}
            </span>
            <h1>
              علّم طفلك قيمة المال…
              <br />
              ودَعه يبني قريته بيده.
            </h1>
            <p>
              في نماء، كل مصروف ومهمة وريال يُدَّخر يتحوّل إلى عالم ثلاثي الأبعاد حيّ يكبر أمام عينيه — من نبتة صغيرة، إلى بيوت تتطوّر، وسوق وطاحونة، حتى يبني قلعته الذهبية.
            </p>
            <div className="lp-cta-row">
              <button className="lp-btn" onClick={start}>ابدأ التجربة مجاناً</button>
              <a href="#decisions" className="lp-btn lp-btn-ghost">شاهد كيف تعمل</a>
            </div>
          </div>

          {/* Live Stage Story Pill (bottom-right so the entire upper sky, moon, sun & flag stay 100% pure!) */}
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

          {/* Interactive Camera Freedom Hint (bottom-left on desktop — fades cleanly before portal wave!) */}
          <div
            className="lp-cam-hint"
            style={{ opacity: hudFadeOut * 0.94 }}
            aria-hidden="true"
          >
            <span>🖱️</span>
            <span>حرّك الماوس أو اسحب لتدوير الكاميرا</span>
          </div>

          {/* Scroll cue at very top */}
          <div
            className="lp-scroll-cue"
            style={{ opacity: 1 - clamp(p / 0.08) }}
            aria-hidden="true"
          >
            <span>مرّر للأسفل وشاهد القرية تنبض بالحياة</span>
            <i className="lp-scroll-arrow">↓</i>
          </div>

          {/* Mobile-only compact savings strip — fades out cleanly BEFORE cloud curtain rises! */}
          <div className="lp-mob-meter" style={{ opacity: hudFadeOut }} aria-live="polite">
            <div className="lp-mob-top">
              <span>{currentMilestone.name}</span>
              <strong>{riyal.toLocaleString('ar-SA')} ريال</strong>
            </div>
            <div className="lp-mob-bar">
              <i style={{ width: `${p * 100}%` }} />
            </div>
          </div>

          {/* CINEMATIC RAIN + MULTI-LAYER CLOUD PORTAL CURTAIN AT THE END OF THE 3D STAGE */}
          <div
            className="lp-portal-rain"
            style={{ opacity: portalT }}
            aria-hidden="true"
          >
            {RAIN_DROPS.map((d) => (
              <span
                key={d.id}
                className={`lp-drop lp-drop-${d.kind}`}
                style={{
                  left: `${d.left}%`,
                  animationDelay: `${d.delay}s`,
                  animationDuration: `${d.dur}s`,
                  width: `${d.size}px`,
                  height: `${d.size}px`,
                  opacity: d.depth,
                }}
              >
                {d.kind === 'coin' ? (isNight ? '★' : '﷼') : d.kind === 'leaf' ? '✦' : '•'}
              </span>
            ))}
          </div>

          <div
            className="lp-portal-curtain"
            style={{
              transform: `translateY(${(1 - portalT) * 102}%)`,
              opacity: portalT > 0.02 ? 1 : 0,
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="lp-curtain-svg">
              <path
                d="M0,150 C160,40 320,175 520,102 C740,22 950,165 1190,82 C1310,40 1385,76 1440,104 L1440,260 L0,260 Z"
                fill={isNight ? '#1B345F' : '#CDEBF5'}
                opacity="0.78"
              />
              <path
                d="M0,176 C220,96 440,206 700,132 C970,58 1195,186 1440,122 L1440,260 L0,260 Z"
                fill={isNight ? '#132749' : '#F3E8CE'}
                opacity="0.92"
              />
              <path
                d="M0,204 C290,148 580,228 880,168 C1130,118 1310,192 1440,162 L1440,260 L0,260 Z"
                fill={isNight ? '#0B172B' : '#FBF9F2'}
              />
            </svg>
          </div>
        </div>
      </section>

      {/* ---------- SECTION 1: INTERACTIVE VILLAGE DECISIONS ---------- */}
      <section id="decisions" className="lp-sec lp-decisions">
        <div className="lp-bridge" data-reveal>
          <div className="lp-bridge-pill">
            <span>{isNight ? '✨ وصلت إلى قلب القرية تحت النجوم' : '🌱 من المشهد الحي إلى عالم نماء'}</span>
          </div>
        </div>

        <div className="lp-sec-head" data-reveal>
          <h2>كل قرار مالي يحكي قصة في قريته.</h2>
          <p>بدل النصائح النظرية، يرى طفلك نتيجة اختياره فوراً — اختر أي قرار أدناه لتجربة الأثر مباشرة.</p>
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
                style={
                  active
                    ? {
                        background: d.accent,
                        color: d.accent === '#F4B63F' ? '#13294B' : '#FFFFFF',
                      }
                    : undefined
                }
                onClick={() => setActiveDecision(d.id)}
              >
                <span>{d.label}</span>
                <small>{d.building}</small>
              </button>
            );
          })}
        </div>

        <div data-reveal>
          <div
            key={selectedDecision.id}
            role="tabpanel"
            className="lp-dec-stage"
            style={{ background: isNight ? selectedDecision.tintNight : selectedDecision.tintDay }}
          >
            <div className="lp-dec-visual">
              <div
                className="lp-dec-badge"
                style={{
                  background: selectedDecision.accent,
                  color: selectedDecision.accent === '#F4B63F' ? '#13294B' : '#FFFFFF',
                }}
              >
                {selectedDecision.reward}
              </div>
              <div className="lp-dec-emblem-box">
                <DecisionEmblem icon={selectedDecision.icon} />
              </div>
              <div className="lp-dec-meter">
                <div className="lp-dec-meter-head">
                  <span>تطوّر {selectedDecision.building}</span>
                  <strong>{selectedDecision.progress.toLocaleString('ar-SA')}٪</strong>
                </div>
                <div className="lp-dec-track">
                  <i style={{ width: `${selectedDecision.progress}%`, background: selectedDecision.accent }} />
                </div>
              </div>
            </div>

            <div className="lp-dec-copy">
              <div className="lp-dec-scenario">
                <span>موقف حقيقي داخل نماء</span>
                <p>{selectedDecision.example}</p>
              </div>
              <h3>{selectedDecision.resultTitle}</h3>
              <p className="lp-dec-desc">{selectedDecision.resultDesc}</p>
              <button className="lp-btn lp-btn-sm" onClick={start}>جرّب هذا الدور الآن</button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- SECTION 2: HOW IT WORKS (ANIMATED 3-STEP WEEKLY LOOP) ---------- */}
      <section id="how" className="lp-sec lp-how">
        <div className="lp-sec-head" data-reveal>
          <h2>ثلاث خطوات بسيطة، تصنع عادة لعمر كامل.</h2>
          <p>دورة أسبوعية ممتعة تجمع الأسرة حول أهداف واضحة ومنافسة شريفة بلا تعقيد.</p>
        </div>

        <ol className="lp-flow">
          <li data-reveal style={{ transitionDelay: '0ms' }}>
            <div className="lp-step-top">
              <b>١</b>
              <span className="lp-step-tag">ولي الأمر يوجّه</span>
            </div>
            <h3>تحدّد المصروف والمهام</h3>
            <p>ضَع مصروفاً أسبوعياً ومهاماً تناسب عمر كل طفل — مع مكافآت نقدية أو نقاط وتواريخ واضحة.</p>
          </li>
          <li data-reveal style={{ transitionDelay: '35ms' }}>
            <div className="lp-step-top">
              <b>٢</b>
              <span className="lp-step-tag">الطفل يتّخذ القرار</span>
            </div>
            <h3>ينجز ويوزّع رصيده بوعي</h3>
            <p>يختار بنفسه كم يدّخر لحصالته، كم يستثمر في مشروع العائلة، وكم يتبرّع لمبادرات الخير.</p>
          </li>
          <li data-reveal style={{ transitionDelay: '70ms' }}>
            <div className="lp-step-top">
              <b>٣</b>
              <span className="lp-step-tag">المكافأة الحية</span>
            </div>
            <h3>تزدهر القرية ويتصدّر الدوري</h3>
            <p>يكبر الحيّ وتترقّى المباني ثلاثية الأبعاد، وتتحوّل الثقافة المالية إلى شغف أسبوعي ينتظره.</p>
          </li>
        </ol>
      </section>

      {/* ---------- SECTION 3: LIVELY SPLIT SHOWCASE (KID / PARENT) ---------- */}
      <section id="who" className="lp-sec lp-who">
        <div className="lp-who-col lp-kid" data-reveal style={{ transitionDelay: '0ms' }}>
          <div className="lp-who-head">
            <h2>تجربة الطفل</h2>
            <span className="lp-who-chip">متعة وتحدّي</span>
          </div>
          <ul>
            <li>حصالات ذكية بأهداف يختارها بنفسه ومؤشّر تقدّم حي</li>
            <li>قرية ثلاثية الأبعاد تكبر وتتحسّن مع كل قرار مالي ناجح</li>
            <li>دوري عائلي أسبوعي يجمع الإخوة في منافسة إيجابية</li>
            <li>متجر مكافآت يستبدل فيه نقاطه بجوائز عائلية حقيقية</li>
          </ul>

          <div className="lp-mini-card">
            <div className="lp-mini-row">
              <strong>حصالة الدراجة الجديدة</strong>
              <span className="lp-mini-val">٣٠٠ / ٤٠٠ ريال</span>
            </div>
            <div className="lp-mini-track">
              <i style={{ width: '75%' }} />
            </div>
            <div className="lp-mini-podium">
              <span className="lp-podium-1">🥇 سالم — ٩٢ نقطة</span>
              <span className="lp-podium-2">🥈 خالد — ٨٤ نقطة</span>
            </div>
          </div>
        </div>

        <div className="lp-who-col lp-parent" data-reveal style={{ transitionDelay: '70ms' }}>
          <div className="lp-who-head">
            <h2>لوحة ولي الأمر</h2>
            <span className="lp-who-chip lp-chip-gold">طمأنينة وإشراف</span>
          </div>
          <ul>
            <li>تحويل المصروف ومتابعة كل عملية لحظة بلحظة</li>
            <li>إنشاء مهام ومشاريع استثمار عائلية بعوائد تعليمية</li>
            <li>مستشار ذكي يقترح مهاماً ونصائح تربوية حسب العمر</li>
            <li>ملخّصات شهرية تكشف توازن الادخار والصرف والعطاء</li>
          </ul>

          <div className="lp-mini-card lp-mini-coach">
            <div className="lp-mini-row">
              <strong>توصية المستشار الذكي</strong>
              <span className="lp-mini-tag">لعمر ١٠ سنوات</span>
            </div>
            <p className="lp-coach-quote">
              «تحدّي الأسبوع: ادخار ٢٠٪ من المصروف مقابل ترقية فورية لبرج القلعة.»
            </p>
            <div className="lp-coach-bars">
              <span>ادخار ٥٢٪</span>
              <span>استثمار ٢٨٪</span>
              <span>عطاء ٢٠٪</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- SECTION 4: SAFE SANDBOX HIGHLIGHTS ---------- */}
      <section className="lp-sec lp-sandbox-strip" data-reveal>
        <div className="lp-sand-item">
          <strong>دخول فوري بدون تسجيل</strong>
          <p>استعرض لوحة الأب والابن والقرية والدوري بضغطة واحدة وببيانات جاهزة.</p>
        </div>
        <div className="lp-sand-item">
          <strong>نسخة معزولة لك وحدك</strong>
          <p>كل تجربة تجريها محفوظة داخل متصفحك فقط دون أي تداخل مع زوار آخرين.</p>
        </div>
        <div className="lp-sand-item">
          <strong>إعادة ضبط بضغطة زر</strong>
          <p>جرّب التحويلات والمهام وإنهاء الدوري بحرية، ثم أعد الديمو لحالته الأصلية فوراً.</p>
        </div>
      </section>

      {/* ---------- SECTION 5: VIBRANT FINAL CTA ---------- */}
      <section className="lp-sec lp-final-wrap" data-reveal>
        <div className="lp-final">
          <div className="lp-float-coin lp-fc-1" aria-hidden="true">﷼</div>
          <div className="lp-float-coin lp-fc-2" aria-hidden="true">★</div>
          <h2>ازرع البذرة الأولى اليوم.</h2>
          <p>دقيقتان في النسخة التجريبية تكفي لترى كيف تتحوّل إدارة المصروف إلى مغامرة يحبها أطفالك.</p>
          <div className="lp-final-actions">
            <button className="lp-btn lp-btn-light" onClick={start}>ابدأ التجربة الآن</button>
            <a href="#top" className="lp-btn lp-btn-outline">شاهد القرية ثلاثية الأبعاد ↑</a>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <span>© {new Date().getFullYear()} نماء — فريق GOTL • تعليم مالي تفاعلي للجيل القادم</span>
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
  --bg:#FBF9F2;
  --surface:#FFFFFF;
  --surface-alt:#FFF6E0;
  --surface-kid:#CDEBF5;
  --text:#13294B;
  --text-muted:#304B6D;
  --border:#13294B;
  --shadow:#13294B;
  background:var(--bg);
  color:var(--text);
  min-height:100vh;
  overflow-x:clip;
  transition:background .45s ease, color .45s ease;
}

.lp.lp-night{
  --bg:#091426;
  --surface:#11223E;
  --surface-alt:#152A4A;
  --surface-kid:#102944;
  --text:#F3F7FD;
  --text-muted:#AEC3DF;
  --border:#2A446E;
  --shadow:#030812;
}
/* Refined sleek Night Mode borders & soft ambient shadows (no garish yellow outlines!) */
.lp-night .lp-nav,
.lp-night .lp-hero-copy,
.lp-night .lp-stage-pill,
.lp-night .lp-mob-meter,
.lp-night .lp-bridge-pill,
.lp-night .lp-dec-tab,
.lp-night .lp-dec-stage,
.lp-night .lp-dec-visual,
.lp-night .lp-dec-emblem-box,
.lp-night .lp-flow li,
.lp-night .lp-who-col,
.lp-night .lp-mini-card,
.lp-night .lp-sand-item,
.lp-night .lp-final{
  border-width:1.5px;
  border-color:var(--border);
  box-shadow:0 10px 28px rgba(2,8,22,.52), inset 0 1px 0 rgba(164,198,255,.10);
}
.lp-night .lp-btn{border-width:1.5px;border-color:#263E66;box-shadow:0 6px 18px rgba(2,8,22,.45)}
.lp-night .lp-btn:hover{box-shadow:0 9px 24px rgba(2,8,22,.6)}
.lp-night .lp-theme-btn{border-width:1.5px;border-color:#2E4A78;background:#162B4E;box-shadow:0 4px 12px rgba(2,8,22,.4)}
.lp-night .lp-dec-tab.active{border-color:rgba(255,255,255,.28)}
.lp-night .lp-dec-scenario{border-width:1.5px;border-color:#32507D}
.lp-night .lp-dec-track,
.lp-night .lp-mini-track,
.lp-night .lp-mob-bar{border-width:1.5px;border-color:#2C4670}
.lp-night .lp-flow b{border-width:2px;border-color:#13294B;box-shadow:0 4px 14px rgba(2,8,22,.45)}
.lp-night .lp-who-chip{border-width:1.5px;border-color:#355585;box-shadow:none}
.lp-night .lp-chip-gold{border-color:#13294B}
.lp-night .lp-who-col li::before{border-width:2px;border-color:#0B172B}
.lp.lp-night .lp-logo,
.lp.lp-night .lp-links a{color:#F3F7FD !important}

.lp, .lp *{font-family:'IBM Plex Sans Arabic',system-ui,sans-serif !important}
.lp h1,.lp h2,.lp h3,.lp .lp-logo,.lp b,.lp .lp-stage-pill strong,.lp .lp-mob-top strong,.lp .lp-dec-meter-head strong{
  font-family:'Lalezar','IBM Plex Sans Arabic',sans-serif !important;
  font-weight:400;
  letter-spacing:0;
}

/* SOLID CRISP NAVBAR — zero ugly wash-out transparency */
.lp-nav{
  position:fixed;inset:14px 16px auto 16px;z-index:60;
  display:flex;align-items:center;gap:20px;
  padding:10px 14px 10px 18px;
  background:var(--surface);
  border:3px solid var(--border);border-radius:18px;
  box-shadow:5px 5px 0 var(--shadow);
  max-width:1120px;margin:0 auto;
  transition:background .35s, border-color .35s, box-shadow .35s;
}
.lp-logo{display:flex;align-items:center;gap:9px;font-size:28px;color:var(--text);text-decoration:none;line-height:1}
.lp-links{display:flex;gap:22px;margin-inline-start:auto}
.lp-links a{color:var(--text);text-decoration:none;font-weight:700;font-size:15px;transition:color .15s}
.lp-links a:hover{color:var(--coin);text-decoration:underline;text-underline-offset:6px}
.lp-nav-actions{display:flex;align-items:center;gap:10px}

.lp-theme-btn{
  display:inline-flex;align-items:center;gap:7px;
  background:var(--bg);color:var(--text);
  border:2.5px solid var(--border);border-radius:12px;
  padding:7px 14px;font-size:14px;font-weight:700;cursor:pointer;
  box-shadow:3px 3px 0 var(--shadow);
  transition:transform .14s, box-shadow .14s, background .25s;
}
.lp-theme-btn:hover{transform:translate(-1px,-2px);box-shadow:4px 5px 0 var(--shadow)}
.lp-theme-btn:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--shadow)}
.lp-theme-ico{font-size:16px;line-height:1}

/* Storybook Buttons */
.lp-btn{
  background:var(--coin);color:#13294B;
  border:3px solid var(--border);border-radius:14px;
  padding:13px 26px;font-size:17px;font-weight:700;cursor:pointer;
  box-shadow:4px 4px 0 var(--shadow);text-decoration:none;
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  transition:transform .14s cubic-bezier(.3,1.5,.5,1), box-shadow .14s;
}
.lp-btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--shadow)}
.lp-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--shadow)}
.lp-btn:focus-visible,.lp a:focus-visible,.lp-theme-btn:focus-visible{outline:3px solid var(--palm);outline-offset:3px}
.lp-btn:focus:not(:focus-visible),.lp-theme-btn:focus:not(:focus-visible),.lp-dec-tab:focus:not(:focus-visible),.lp a:focus:not(:focus-visible){outline:none}
.lp-btn-sm{padding:8px 18px;font-size:15px;box-shadow:3px 3px 0 var(--shadow)}
.lp-btn-ghost{background:var(--surface);color:var(--text)}
.lp-btn-light{background:#fff;color:#13294B;border-color:#13294B}
.lp-btn-outline{background:transparent;color:#fff;border-color:#fff;box-shadow:4px 4px 0 rgba(4,10,22,.4)}
.lp-btn-outline:hover{background:rgba(255,255,255,.14)}

/* 3D Scroll Hero Stage */
.lp-stage{height:460vh;position:relative}
.lp-sticky{position:sticky;top:0;height:100vh;overflow:hidden;background:#0D1C36}
.lp-canvas-wrap{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y}
.lp-canvas-wrap.is-dragging{cursor:grabbing}

.lp-hero-copy{
  position:absolute;top:102px;right:max(24px,calc(50% - 560px));
  max-width:500px;z-index:20;
  background:var(--surface);
  border:3px solid var(--border);border-radius:24px;
  padding:22px 26px 24px;box-shadow:7px 7px 0 var(--shadow);
  transition:opacity .2s ease-out, background .35s, border-color .35s;
}
.lp-hero-kicker{
  display:inline-block;margin-bottom:10px;
  background:var(--sand);color:#13294B;
  border:2px solid #13294B;border-radius:99px;
  padding:4px 13px;font-size:13px;font-weight:700;
}
.lp-night .lp-hero-kicker{background:#183056;color:#D4E6FF;border:1.5px solid #355482}
.lp-hero-copy h1{font-size:clamp(34px,4vw,52px);line-height:1.18;margin:0 0 12px;color:var(--text)}
.lp-hero-copy p{font-size:clamp(15px,1.2vw,16.5px);line-height:1.78;margin:0 0 20px;font-weight:500;color:var(--text-muted)}
.lp-cta-row{display:flex;flex-wrap:wrap;gap:12px}

.lp-stage-pill{
  position:absolute;bottom:22px;right:24px;z-index:20;
  display:flex;align-items:center;gap:12px;
  background:var(--surface);
  border:3px solid var(--border);border-radius:18px;
  padding:10px 18px;box-shadow:4px 4px 0 var(--shadow);
  pointer-events:none;transition:opacity .25s, transform .25s, background .35s;
}
.lp-stage-dot{
  width:14px;height:14px;border-radius:50%;background:var(--palm);
  border:2.5px solid var(--border);flex-shrink:0;
  box-shadow:0 0 0 4px rgba(46,125,91,.28);
}
.lp-stage-pill strong{display:block;font-size:24px;line-height:1.1;color:var(--text)}
.lp-stage-pill small{display:block;font-size:13px;font-weight:600;color:var(--text-muted)}

.lp-cam-hint{
  position:absolute;bottom:18px;left:18px;z-index:20;
  display:inline-flex;align-items:center;gap:7px;
  background:#13294B;color:#FFFDF7;
  border:2px solid #2F4E7D;border-radius:99px;
  padding:6px 14px;font-size:12px;font-weight:700;
  box-shadow:0 6px 18px rgba(4,10,22,.38);pointer-events:none;
  transition:opacity .25s;
}

.lp-scroll-cue{
  position:absolute;bottom:22px;left:50%;transform:translateX(-50%);z-index:20;
  display:flex;align-items:center;gap:10px;
  background:#13294B;color:#FFFDF7;
  padding:10px 22px;border-radius:99px;border:2px solid #2F4E7D;
  font-size:14px;font-weight:700;pointer-events:none;
  box-shadow:0 8px 24px rgba(4,10,22,.38);
  transition:opacity .25s;
}
.lp-scroll-arrow{
  font-style:normal;color:#F4B63F;font-size:18px;
  animation:lpBounce 1.4s ease-in-out infinite;
}
@keyframes lpBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}

.lp-mob-meter{display:none}

/* CINEMATIC GOLDEN COIN / LEAF RAIN + PARALLAX CLOUD PORTAL TRANSITION */
.lp-portal-rain{
  position:absolute;inset:0;z-index:24;pointer-events:none;overflow:hidden;
  transition:opacity .2s linear;
}
.lp-drop{
  position:absolute;top:-42px;display:grid;place-items:center;
  font-weight:800;border-radius:50%;
  animation:lpRainFall linear infinite;
}
.lp-drop-coin{
  background:#FFD859;color:#13294B;border:2px solid #13294B;
  font-size:13px;box-shadow:0 4px 14px rgba(255,216,89,.75);
}
.lp-drop-leaf{
  background:#36B37E;color:#FFFDF7;border:2px solid #13294B;
  font-size:11px;border-radius:60% 0 60% 0;
}
.lp-drop-spark{
  background:#FFF5C2;color:#F4B63F;font-size:16px;
  box-shadow:0 0 12px #FFD86B;
}
@keyframes lpRainFall{
  0%{transform:translateY(-40px) rotate(0deg) scale(.85);opacity:0}
  15%{opacity:1}
  85%{opacity:1}
  100%{transform:translateY(108vh) rotate(260deg) scale(1.05);opacity:0}
}

.lp-portal-curtain{
  position:absolute;left:0;right:0;bottom:-2px;z-index:26;pointer-events:none;
  line-height:0;will-change:transform;
}
.lp-curtain-svg{width:100%;height:260px;display:block}

/* Storybook Bridge Pill (nested cleanly inside #decisions so anchor jump NEVER clips behind navbar!) */
.lp-bridge{display:flex;justify-content:flex-start;margin-bottom:22px;position:relative;z-index:10}
.lp-bridge-pill{
  background:var(--surface);color:var(--text);
  border:3px solid var(--border);border-radius:99px;
  padding:8px 20px;font-size:14px;font-weight:700;
  box-shadow:4px 4px 0 var(--shadow);
}

/* Shared Section Layout + Scroll Reveal Motion */
.lp-sec{max-width:1120px;margin:0 auto;padding:56px 24px 74px;scroll-margin-top:108px}
.lp-sec-head{margin-bottom:38px}
.lp h2{font-size:clamp(34px,4.2vw,52px);line-height:1.18;margin:0 0 12px;color:var(--text)}
.lp-sec-head p{font-size:18px;line-height:1.78;color:var(--text-muted);margin:0;max-width:58ch;font-weight:500}

[data-reveal]{
  opacity:0;
  transform:translateY(16px) scale(.992);
  transition:opacity .30s cubic-bezier(.22,1,.36,1), transform .30s cubic-bezier(.22,1,.36,1);
}
[data-reveal].is-in{opacity:1;transform:translateY(0) scale(1)}

/* Section 1: Interactive Decision Explorer */
.lp-dec-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px}
.lp-dec-tab{
  background:var(--surface);color:var(--text);
  border:3px solid var(--border);border-radius:18px;
  padding:16px 14px;text-align:right;cursor:pointer;
  box-shadow:4px 4px 0 var(--shadow);
  transition:transform .16s cubic-bezier(.3,1.5,.5,1), box-shadow .16s, background .2s;
}
.lp-dec-tab:hover{transform:translate(-2px,-3px);box-shadow:6px 6px 0 var(--shadow)}
.lp-dec-tab span{display:block;font-size:20px;font-weight:700;margin-bottom:2px}
.lp-dec-tab small{display:block;font-size:13px;opacity:.85;font-weight:600}
.lp-dec-tab.active{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--shadow)}

.lp-dec-stage{
  display:grid;grid-template-columns:.92fr 1.08fr;gap:32px;align-items:center;
  border:3px solid var(--border);border-radius:28px;padding:34px;
  box-shadow:8px 8px 0 var(--shadow);
  animation:lpStagePop .38s cubic-bezier(.22,1,.36,1);
}
@keyframes lpStagePop{from{opacity:.4;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}

.lp-dec-visual{
  background:var(--surface);border:3px solid var(--border);border-radius:22px;padding:24px;
  box-shadow:5px 5px 0 var(--shadow);display:grid;gap:18px;justify-items:center;
}
.lp-dec-badge{
  padding:6px 16px;border-radius:99px;border:2.5px solid var(--border);
  font-weight:700;font-size:14px;box-shadow:2px 2px 0 var(--shadow);
}
.lp-dec-emblem-box{
  width:118px;height:118px;border-radius:26px;background:var(--bg);
  border:3px solid var(--border);display:grid;place-items:center;
  animation:lpBob 3.4s ease-in-out infinite;
}
@keyframes lpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.lp-mini-spin{animation:lpSpinSlow 7s linear infinite}
@keyframes lpSpinSlow{to{transform:rotate(360deg)}}

.lp-dec-meter{width:100%}
.lp-dec-meter-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;font-size:14px;font-weight:700}
.lp-dec-meter-head strong{font-size:24px;color:var(--palm)}
.lp-night .lp-dec-meter-head strong{color:#6EE7B7}
.lp-dec-track{height:16px;background:var(--sand);border:2.5px solid var(--border);border-radius:99px;overflow:hidden}
.lp-night .lp-dec-track{background:#0A1527}
.lp-dec-track i{display:block;height:100%;border-radius:99px;transition:width .55s cubic-bezier(.22,1,.36,1)}

.lp-dec-scenario{
  background:var(--surface);border:2.5px dashed var(--border);border-radius:16px;padding:13px 16px;margin-bottom:18px;
}
.lp-dec-scenario span{
  display:inline-block;background:var(--coin);color:#13294B;font-size:12px;font-weight:700;
  padding:2px 10px;border-radius:99px;border:2px solid #13294B;margin-bottom:6px;
}
.lp-dec-scenario p{margin:0;font-size:15.5px;font-weight:600;color:var(--text)}
.lp-dec-copy h3{font-size:clamp(26px,2.8vw,34px);line-height:1.25;margin:0 0 10px;color:var(--text)}
.lp-dec-desc{font-size:17px;line-height:1.82;margin:0 0 22px;color:var(--text-muted);font-weight:500}

/* Section 2: 3-Step Flow */
.lp-how{padding-top:42px}
.lp-flow{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.lp-flow li{
  background:var(--surface);border:3px solid var(--border);border-radius:24px;padding:28px;
  box-shadow:6px 6px 0 var(--shadow);position:relative;
  transition:transform .2s cubic-bezier(.3,1.5,.5,1), box-shadow .2s, opacity .30s;
}
.lp-flow li:hover{transform:translate(-3px,-5px) !important;box-shadow:9px 9px 0 var(--shadow)}
.lp-step-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.lp-flow b{
  display:inline-grid;place-items:center;width:54px;height:54px;border-radius:50%;
  background:var(--coin);color:#13294B;border:3px solid var(--border);font-size:28px;line-height:1;
  box-shadow:3px 3px 0 var(--shadow);
}
.lp-step-tag{
  background:var(--sky);color:#13294B;border:2px solid #13294B;
  border-radius:99px;padding:4px 12px;font-size:12px;font-weight:700;white-space:nowrap;flex-shrink:0;
}
.lp-night .lp-step-tag{background:#183056;color:#CFE4FF;border:1.5px solid #355482}
.lp-flow h3{font-size:27px;margin:0 0 10px;line-height:1.25;color:var(--text)}
.lp-flow p{font-size:16px;line-height:1.8;margin:0;color:var(--text-muted);font-weight:500}

/* Section 3: Who Showcase */
.lp-who{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding-top:32px}
.lp-who-col{
  border:3px solid var(--border);border-radius:28px;padding:34px;
  box-shadow:8px 8px 0 var(--shadow);display:flex;flex-direction:column;
}
.lp-kid{background:var(--surface-kid)}
.lp-parent{background:var(--surface-alt)}
.lp-who-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.lp-who-head h2{margin:0}
.lp-who-chip{
  background:var(--surface);color:var(--text);border:2.5px solid var(--border);border-radius:99px;
  padding:5px 14px;font-size:13px;font-weight:700;box-shadow:2px 2px 0 var(--shadow);
  white-space:nowrap;flex-shrink:0;
}
.lp-chip-gold{background:var(--coin);color:#13294B;border-color:#13294B}
.lp-who-col ul{margin:0 0 24px;padding:0;list-style:none;display:grid;gap:13px}
.lp-who-col li{font-size:17px;font-weight:600;line-height:1.65;padding-inline-start:28px;position:relative;color:var(--text)}
.lp-who-col li::before{
  content:'';position:absolute;right:0;top:8px;width:14px;height:14px;
  border-radius:50%;background:var(--coin);border:2.5px solid var(--border);
}

.lp-mini-card{
  margin-top:auto;background:var(--surface);border:3px solid var(--border);border-radius:20px;
  padding:18px 20px;box-shadow:4px 4px 0 var(--shadow);
}
.lp-mini-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:15px;color:var(--text)}
.lp-mini-val{color:var(--palm);font-weight:700;font-size:14px}
.lp-night .lp-mini-val{color:#6EE7B7}
.lp-mini-tag{background:var(--sky);color:#13294B;border:2px solid #13294B;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700;white-space:nowrap;flex-shrink:0}
.lp-night .lp-mini-tag{background:#183056;color:#CFE4FF;border:1.5px solid #355482}
.lp-mini-track{height:14px;background:var(--sand);border:2px solid var(--border);border-radius:99px;overflow:hidden;margin-bottom:12px}
.lp-night .lp-mini-track{background:#091426}
.lp-mini-track i{display:block;height:100%;background:linear-gradient(90deg,#2E7D5B,#F4B63F);border-radius:99px}
.lp-mini-podium{display:flex;gap:8px;flex-wrap:wrap;font-size:13px;font-weight:700;color:#13294B}
.lp-podium-1{background:#FFF3CC;border:2px solid #13294B;border-radius:10px;padding:4px 10px}
.lp-podium-2{background:#E8EEF6;border:2px solid #13294B;border-radius:10px;padding:4px 10px}
.lp-coach-quote{margin:0 0 12px;font-size:14.5px;line-height:1.75;color:var(--text-muted);font-weight:600}
.lp-coach-bars{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#13294B}
.lp-coach-bars span{background:#D9F4E5;border:2px solid #13294B;border-radius:99px;padding:3px 10px}

/* Section 4: Safe Sandbox Strip */
.lp-sandbox-strip{padding-top:20px;padding-bottom:24px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.lp-sand-item{
  background:var(--surface);border:3px solid var(--border);border-radius:20px;padding:22px 24px;
  box-shadow:5px 5px 0 var(--shadow);
}
.lp-sand-item strong{display:block;font-size:18px;margin-bottom:6px;color:var(--text)}
.lp-sand-item p{margin:0;font-size:15px;line-height:1.72;color:var(--text-muted);font-weight:500}

/* Section 5: Final CTA */
.lp-final-wrap{padding-top:36px;padding-bottom:60px}
.lp-final{
  position:relative;overflow:hidden;text-align:center;
  background:var(--palm);color:#fff;
  border:3px solid var(--border);border-radius:32px;
  padding:74px 28px;box-shadow:9px 9px 0 var(--shadow);
}
.lp-night .lp-final{background:linear-gradient(135deg,#13373A 0%,#1A4D45 100%)}
.lp-final h2{color:#fff;margin-bottom:10px}
.lp-final p{font-size:19px;margin:0 0 28px;opacity:.95;font-weight:500}
.lp-final-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}

.lp-float-coin{
  position:absolute;width:62px;height:62px;border-radius:50%;
  background:var(--coin);color:#13294B;border:3px solid #13294B;
  display:grid;place-items:center;font-size:28px;font-weight:700;
  box-shadow:4px 4px 0 #13294B;pointer-events:none;
  animation:lpBob 3.6s ease-in-out infinite;
}
.lp-fc-1{top:26px;right:40px}
.lp-fc-2{bottom:26px;left:44px;animation-delay:1.2s}

.lp-foot{text-align:center;padding:24px 20px 36px;font-size:14px;font-weight:600;color:var(--text-muted)}

/* Mobile Responsive */
@media (max-width:900px){
  .lp-links,.lp-cam-hint{display:none}
  .lp-nav{gap:10px;padding:8px 12px}
  .lp-nav-actions{margin-inline-start:auto;gap:8px}
  .lp-theme-btn{padding:6px 10px;font-size:13px}
  .lp-btn-sm{padding:7px 14px;font-size:14px}
  .lp-hero-copy{
    top:80px;right:14px;left:14px;max-width:none;
    padding:14px 16px 15px;border-radius:20px;box-shadow:5px 5px 0 var(--shadow);
  }
  .lp-hero-kicker{font-size:11.5px;padding:3px 10px;margin-bottom:6px}
  .lp-hero-copy h1{font-size:27px;line-height:1.15;margin-bottom:6px}
  .lp-hero-copy p{font-size:13px;line-height:1.58;margin-bottom:12px}
  .lp-cta-row{gap:8px;flex-wrap:nowrap}
  .lp-hero-copy .lp-btn{padding:9px 12px;font-size:13.5px;flex:1 1 0;border-radius:12px}
  .lp-stage-pill{display:none}
  .lp-scroll-cue{bottom:106px;font-size:12px;padding:7px 14px;white-space:nowrap}
  .lp-mob-meter{
    display:block;position:absolute;bottom:20px;left:16px;right:16px;z-index:25;
    background:var(--surface);border:3px solid var(--border);border-radius:16px;
    padding:10px 14px;box-shadow:4px 4px 0 var(--shadow);transition:opacity .22s;
    pointer-events:none;
  }
  .lp-mob-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;font-size:14px;font-weight:700}
  .lp-mob-top strong{font-size:22px;color:var(--palm)}
  .lp-night .lp-mob-top strong{color:#6EE7B7}
  .lp-mob-bar{height:10px;background:var(--sand);border:2px solid var(--border);border-radius:99px;overflow:hidden}
  .lp-mob-bar i{display:block;height:100%;background:linear-gradient(90deg,#2E7D5B,#F4B63F)}
  .lp-curtain-svg{height:150px}

  .lp-sec{padding:54px 16px 56px;scroll-margin-top:98px}
  .lp-decisions{padding-top:48px}
  .lp-dec-tabs{grid-template-columns:repeat(2,1fr);gap:10px}
  .lp-dec-stage{grid-template-columns:1fr;padding:20px}
  .lp-flow,.lp-who,.lp-sandbox-strip{grid-template-columns:1fr}
  .lp-who-col{padding:24px 20px}
  .lp-who-head{gap:8px}
  .lp-who-head h2{font-size:29px}
  .lp-who-chip{font-size:12px;padding:4px 11px}
  .lp-fc-1,.lp-fc-2{display:none}
}

@media (prefers-reduced-motion:reduce){
  [data-reveal]{opacity:1;transform:none;transition:none}
  .lp-scroll-arrow,.lp-dec-emblem-box,.lp-mini-spin,.lp-float-coin,.lp-drop{animation:none}
}
`;
