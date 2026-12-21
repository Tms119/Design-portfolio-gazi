import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brush,
  ChevronLeft,
  ChevronRight,
  Compass,
  Grid,
  Layers,
  Mail,
  Quote,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  CASE_STUDIES,
  CaseStudy,
  FLOATING_SKILLS,
  REASONS_TO_WORK,
  RESULTS_PROOF,
  SECTIONS,
  SHOGI_TOOLS,
  SPECIALTIES,
  TESTIMONIALS,
  TOOLKIT_SHIELDS,
} from './data/portfolio';
import {
  CaseStudyVisual,
  HeroSumiIllustration,
  InkBrushSweep,
  ScrollTrimSvg,
  SpecialtyVisual,
} from './components/SumiArt';
import { EnsoExplorer } from './components/EnsoExplorer';
import { Preloader } from './components/Preloader';
import { CaseStudyModal } from './components/CaseStudyModal';

const RING_RADIUS = 23;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const SectionIcon: React.FC<{ icon: string }> = ({ icon }) => {
  switch (icon) {
    case 'shogi':
      return <Sparkles size={18} />;
    case 'layers':
      return <Layers size={18} />;
    case 'brush':
      return <Brush size={18} />;
    case 'grid':
      return <Grid size={18} />;
    case 'quote':
      return <Quote size={18} />;
    case 'chart':
      return <BarChart3 size={18} />;
    case 'enso':
      return <Compass size={18} />;
    case 'mail':
      return <Mail size={18} />;
    default:
      return <Sparkles size={18} />;
  }
};

export function App() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const sectionElsRef = useRef<HTMLElement[]>([]);
  const currentXRef = useRef(0);
  const targetXRef = useRef(0);
  const maxScrollXRef = useRef(0);
  const sectionOffsetsRef = useRef<number[]>([]);
  const activeIdxRef = useRef(0);

  const [driverHeight, setDriverHeight] = useState(8000);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [selectedTool, setSelectedTool] = useState(SHOGI_TOOLS[0]);
  const [liveProjects, setLiveProjects] = useState<CaseStudy[]>(CASE_STUDIES);
  const [totalProjectsCount, setTotalProjectsCount] = useState<number>(CASE_STUDIES.length);
  const [liveTestimonials, setLiveTestimonials] = useState(TESTIMONIALS);
  const [liveSettings, setLiveSettings] = useState<Record<string, string>>({
    designerName: 'GAZI AL SAHAB',
    roleTitle: 'A VISUAL DESIGNER',
    experienceYears: '2+ Years Experience',
    designsShipped: '1,000+ Designs Shipped',
    creatorTier: 'Top 1% LinkedIn Creators',
    email: 'alsahab890@gmail.com',
    linkedinUrl: 'https://linkedin.com',
    behanceUrl: 'https://behance.net',
    dribbbleUrl: 'https://dribbble.com',
    heroKicker: 'CHAPTER 01 · THE SPARK',
    heroGreeting: "A LinkedIn feed moves in 0.4 seconds — great ideas shouldn't die unread. I'm",
    heroBio:
      'I craft high-retention single posts, carousels, infographics, and banners in Figma & Photoshop — trusted behind the scenes by the top 1% of LinkedIn creators.',
    craftKicker: 'CHAPTER 02 · THE CRAFT',
    craftLead: "Good taste isn't luck — it's two instruments sharpened daily.",
    craftDesc:
      'Every design starts with sharp layout architecture in Figma and finishes with tactile lighting, cutouts, and polish in Photoshop. Hover or tap a shogi tile to inspect the craft.',
    workKicker: 'CHAPTER 03 · THE PROOF',
    workHeading: 'SELECTED WORK',
    workLead: 'From rough founder notes to save-worthy visual stories.',
    interludeKicker: 'INTERLUDE · HALFWAY THROUGH THE SCROLL',
    interludeHeading: 'HOW THE CRAFT SCALES',
    interludeDesc:
      "You've seen the highlights. Unroll further to explore the formats, the discipline behind 1,000+ shipped visuals, and what top 1% LinkedIn creators say.",
    specialtiesKicker: 'CHAPTER 04 · THE FORMATS',
    specialtiesHeading: 'WHAT I DESIGN',
    specialtiesLead: 'Earn the stop. Hold the swipe. Convert the profile visit.',
    toolkitKicker: 'CHAPTER 05 · THE DISCIPLINE',
    toolkitHeading: 'REST OF THE TOOLKIT',
    toolkitLead: 'Behind every effortless-looking post is invisible layout discipline.',
    testimonialsKicker: 'CHAPTER 06 · THE ECHO',
    testimonialsHeading: 'WHAT PEOPLE SAY',
    resultsKicker: 'CHAPTER 07 · THE MILESTONE',
    resultsHeading: 'THE NUMBERS BEHIND THE INK',
    resultsLead: 'Two years of obsessing over contrast, hooks, and mobile readability.',
    contactKicker: 'CHAPTER 09 · YOUR TURN',
    contactHeading: "LET'S WRITE YOUR NEXT CHAPTER",
  });
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [workFilter, setWorkFilter] = useState<string>('ALL');
  const [reasonIndex, setReasonIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollY: 0 });

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    service: 'Carousel Retainer',
    volume: 'Monthly retainer (12–20 posts)',
    linkedin: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Hydrate live portfolio data from Cloudflare Workers + D1 API
  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.projects) && data.projects.length > 0) {
          setLiveProjects(data.projects);
        }
        if (typeof data.totalProjects === 'number') {
          setTotalProjectsCount(data.totalProjects);
        }
        if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
          setLiveTestimonials(data.testimonials);
        }
        if (data.settings && typeof data.settings === 'object') {
          setLiveSettings((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .catch(() => {
        // Keep seeded fallback data when offline
      });
  }, []);

  const featuredStudy = useMemo(
    () => liveProjects.find((s) => s.featured) ?? liveProjects[0],
    [liveProjects]
  );
  const otherStudies = useMemo(() => {
    const rest = liveProjects.filter((s) => s.id !== featuredStudy.id);
    if (workFilter === 'ALL') return rest;
    return rest.filter((s) => s.category === workFilter);
  }, [liveProjects, featuredStudy.id, workFilter]);

  // Measure horizontal track width and exact section X offsets
  const measureTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const sectionEls = Array.from(track.querySelectorAll<HTMLElement>('[data-section-id]'));
    sectionElsRef.current = sectionEls;

    if (window.innerWidth <= 960) {
      maxScrollXRef.current = 0;
      track.style.transform = 'none';
      sectionEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const totalScrollableX = Math.max(0, track.scrollWidth - window.innerWidth);
    maxScrollXRef.current = totalScrollableX;
    setDriverHeight(totalScrollableX + window.innerHeight);

    const trackLeft = track.getBoundingClientRect().left;
    const offsets: number[] = [];
    sectionEls.forEach((el) => {
      offsets.push(el.getBoundingClientRect().left - trackLeft);
    });
    sectionOffsetsRef.current = offsets;
  }, []);

  // On-demand 60/120fps lerp loop (sleeps completely at 0% CPU when idle, zero scroll re-renders)
  useEffect(() => {
    measureTrack();
    let rafId = 0;

    const applyFrame = () => {
      rafId = 0;
      if (window.innerWidth <= 960 || !trackRef.current) return;

      const diff = targetXRef.current - currentXRef.current;
      const stillMoving = Math.abs(diff) > 0.35;
      currentXRef.current = stillMoving
        ? currentXRef.current + diff * 0.16
        : targetXRef.current;

      const x = currentXRef.current;
      trackRef.current.style.transform = `translate3d(-${x.toFixed(1)}px, 0, 0)`;

      const maxX = maxScrollXRef.current;
      const pct = maxX > 0 ? Math.min(1, Math.max(0, x / maxX)) : 0;
      if (ringCircleRef.current) {
        ringCircleRef.current.style.strokeDashoffset = `${(
          RING_CIRCUMFERENCE *
          (1 - pct)
        ).toFixed(1)}`;
      }

      const offsets = sectionOffsetsRef.current;
      const els = sectionElsRef.current;
      if (offsets.length > 0) {
        const probeX = x + window.innerWidth * 0.36;
        const revealEdge = x + window.innerWidth * 0.88;
        let currentIdx = 0;

        for (let i = 0; i < offsets.length; i++) {
          if (probeX >= offsets[i]) currentIdx = i;
          if (revealEdge >= offsets[i] && els[i] && !els[i].classList.contains('is-visible')) {
            els[i].classList.add('is-visible');
          }
        }

        if (currentIdx !== activeIdxRef.current) {
          activeIdxRef.current = currentIdx;
          setActiveSectionIndex(currentIdx);
        }
      }

      if (stillMoving) {
        rafId = window.requestAnimationFrame(applyFrame);
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyFrame);
      }
    };

    const onScroll = () => {
      if (window.innerWidth <= 960) return;
      targetXRef.current = Math.min(maxScrollXRef.current, Math.max(0, window.scrollY));
      scheduleFrame();
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 960 || activeStudy) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        window.scrollBy({ top: e.deltaX, behavior: 'auto' });
      }
    };

    const onResize = () => {
      measureTrack();
      targetXRef.current = Math.min(maxScrollXRef.current, Math.max(0, window.scrollY));
      scheduleFrame();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    const remeasureTimer = window.setTimeout(onResize, 300);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.clearTimeout(remeasureTimer);
    };
  }, [measureTrack, activeStudy]);

  const scrollToSection = useCallback((sectionId: string) => {
    setMenuOpen(false);
    const idx = SECTIONS.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;

    if (window.innerWidth <= 960) {
      const target = trackRef.current?.querySelector<HTMLElement>(
        `[data-section-id="${sectionId}"]`
      );
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const offset = sectionOffsetsRef.current[idx];
    if (offset !== undefined) {
      window.scrollTo({
        top: Math.max(0, Math.min(maxScrollXRef.current, offset - 40)),
        behavior: 'smooth',
      });
    }
  }, []);

  // Keyboard ArrowLeft / ArrowRight chapter navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeStudy) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        const nextIdx = Math.min(SECTIONS.length - 1, activeIdxRef.current + 1);
        scrollToSection(SECTIONS[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = Math.max(0, activeIdxRef.current - 1);
        scrollToSection(SECTIONS[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStudy, scrollToSection]);

  // Grab-and-drag horizontal panning on desktop parchment
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth <= 960 || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, canvas, article')) return;
    dragStateRef.current = { active: true, startX: e.clientX, startScrollY: window.scrollY };
    setIsDragging(true);
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = dragStateRef.current.startX - e.clientX;
    window.scrollTo({ top: dragStateRef.current.startScrollY + dx * 1.4, behavior: 'auto' });
  };

  const handleViewportPointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  const currentSection = SECTIONS[activeSectionIndex] ?? SECTIONS[0];
  const nextSection = SECTIONS[Math.min(SECTIONS.length - 1, activeSectionIndex + 1)];
  const isAtEnd = activeSectionIndex >= SECTIONS.length - 1;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setSubmitError(err.error || 'Could not send brief. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Network error — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {!preloaderDone && <Preloader onFinish={() => setPreloaderDone(true)} />}

      <div className="edge-vignette left" aria-hidden="true" />
      <div className="edge-vignette right" aria-hidden="true" />

      {/* Persistent Top Brush Navigation */}
      <nav className="top-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={`top-nav-btn ${activeSectionIndex === 2 ? 'is-active' : ''}`}
          onClick={() => scrollToSection('work')}
        >
          WORK
        </button>
        <a href="/work" className="top-nav-btn">
          VAULT ({totalProjectsCount > 6 ? `${totalProjectsCount}` : 'ALL'})
        </a>
        <button
          type="button"
          className={`top-nav-btn ${activeSectionIndex === 3 ? 'is-active' : ''}`}
          onClick={() => scrollToSection('specialties')}
        >
          SPECIALTIES
        </button>
        <button
          type="button"
          className={`top-nav-btn ${activeSectionIndex === 6 ? 'is-active' : ''}`}
          onClick={() => scrollToSection('results')}
        >
          RESULTS
        </button>
        <button
          type="button"
          className={`top-nav-btn ${activeSectionIndex === 8 ? 'is-active' : ''}`}
          onClick={() => scrollToSection('contact')}
        >
          SET UP A MEET
        </button>
      </nav>

      {/* Top-Right Circular Progress Ring & Section Switcher */}
      <div className="progress-ring-wrap">
        <button
          type="button"
          className="progress-ring-btn"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label="Open section navigation"
        >
          <svg className="progress-ring-svg" width="54" height="54" viewBox="0 0 54 54">
            <circle
              cx="27"
              cy="27"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(139, 42, 34, 0.16)"
              strokeWidth="3"
            />
            <circle
              ref={ringCircleRef}
              cx="27"
              cy="27"
              r={RING_RADIUS}
              fill="none"
              stroke="#8b2a22"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
            />
          </svg>
          <span className="progress-ring-icon">
            <SectionIcon icon={currentSection.icon} />
          </span>
        </button>

        {menuOpen && (
          <div className="sections-dropdown" role="menu">
            <div className="sections-dropdown-title">HANDSCROLL CHAPTERS</div>
            {SECTIONS.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                role="menuitem"
                className={`sections-dropdown-item ${idx === activeSectionIndex ? 'is-active' : ''}`}
                onClick={() => scrollToSection(sec.id)}
              >
                <span>{sec.label}</span>
                <span style={{ opacity: 0.45, fontSize: 11 }}>0{idx + 1}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom-Center Live Story Chapter Bar */}
      <div className="chapter-dots" role="tablist" aria-label="Story chapters">
        <span className="chapter-story-label">
          {currentSection.chapter} · {currentSection.label}
        </span>
        {SECTIONS.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            role="tab"
            aria-selected={idx === activeSectionIndex}
            aria-label={`${sec.chapter}: ${sec.label}`}
            title={`${sec.chapter} · ${sec.label}`}
            className={`chapter-dot ${idx === activeSectionIndex ? 'is-active' : ''}`}
            onClick={() => scrollToSection(sec.id)}
          />
        ))}
      </div>

      {/* Bottom-Right Context-Aware Next Chapter Cue */}
      <button
        type="button"
        className="next-cue-btn"
        onClick={() => scrollToSection(isAtEnd ? 'welcome' : nextSection.id)}
      >
        {activeSectionIndex === 0
          ? 'Unroll the story'
          : isAtEnd
            ? 'Read from Ch. 01'
            : `${nextSection.chapter}: ${nextSection.label}`}
        <ArrowRight size={15} />
      </button>

      {/* Main Vertical-to-Horizontal Scroll Driver */}
      <main className="scroll-driver" style={{ height: `${driverHeight}px` }}>
        <div
          className={`scroll-viewport ${!preloaderDone ? 'is-preloading' : ''} ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerLeave={handleViewportPointerUp}
        >
          <div ref={trackRef} className="scroll-track">
            {/* ==================== SCROLL SEGMENT 1 ==================== */}
            <div className="scroll-segment">
              {/* Opening Crimson Lacquer Roller */}
              <div className="lacquer-roller left" aria-hidden="true">
                <div className="lacquer-roller-band" />
                <div className="lacquer-roller-motif">視覚の匠・ガジ</div>
                <div className="lacquer-roller-band" />
              </div>

              <div className="scroll-trim top">
                <ScrollTrimSvg />
              </div>
              <div className="scroll-trim bottom">
                <ScrollTrimSvg />
              </div>

              {/* SECTION 1: WELCOME / HERO */}
              <section
                className={`scroll-section hero-section ${preloaderDone ? 'is-visible' : ''}`}
                data-section-id="welcome"
              >
                <div className="jp-calligraphy" aria-hidden="true">
                  <span className="jp-col">視覚は心と戦略の架け橋</span>
                  <span className="jp-col">美しさの中に影響力</span>
                  <span className="jp-col">一目で伝わるデザイン</span>
                </div>

                <div className="hero-art-wrap reveal-target">
                  <HeroSumiIllustration />
                </div>

                <div className="hero-copy reveal-target reveal-delay-1">
                  <span className="story-kicker">{liveSettings.heroKicker}</span>
                  <span className="hero-greeting" style={{ fontSize: 15 }}>
                    {liveSettings.heroGreeting}
                  </span>
                  <h1 className="brush-heading hero-name">{liveSettings.designerName}</h1>
                  <div className="brush-heading crimson hero-role">{liveSettings.roleTitle}</div>
                  <div className="hero-wit-line">
                    <span>and a</span>
                    <span className="strike-brush">template recycler</span>
                    <strong style={{ color: 'var(--crimson)' }}>scroll-stopper.</strong>
                  </div>
                  <p className="body-copy">{liveSettings.heroBio}</p>

                  <div className="hero-proof-strip">
                    <span className="proof-chip">{liveSettings.experienceYears}</span>
                    <span className="proof-chip">{liveSettings.designsShipped}</span>
                    <span className="proof-chip">{liveSettings.creatorTier}</span>
                  </div>

                  <div className="hero-ctas">
                    <button
                      type="button"
                      className="btn-brush-primary"
                      onClick={() => scrollToSection('work')}
                    >
                      SELECTED WORK
                    </button>
                    <button
                      type="button"
                      className="btn-brush-oval"
                      onClick={() => scrollToSection('contact')}
                    >
                      LET&apos;S TALK
                    </button>
                  </div>
                </div>
              </section>

              {/* SECTION 2: CRAFTSTACK (SHOGI TILES) */}
              <section className="scroll-section craftstack-section" data-section-id="craftstack">
                <div className="vertical-title-col reveal-target">
                  <h2 className="rotated-brush-title">CRAFTSTACK</h2>
                </div>

                <div className="shogi-arena reveal-target reveal-delay-1">
                  <div>
                    <span className="story-kicker">{liveSettings.craftKicker}</span>
                    <p className="story-lead">{liveSettings.craftLead}</p>
                    <p className="body-copy" style={{ marginTop: 6 }}>
                      {liveSettings.craftDesc}
                    </p>
                  </div>

                  <div className="shogi-arc" role="tablist" aria-label="Core design tools">
                    {SHOGI_TOOLS.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        role="tab"
                        aria-selected={selectedTool.id === tool.id}
                        className={`shogi-tile ${selectedTool.id === tool.id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedTool(tool)}
                        onMouseEnter={() => setSelectedTool(tool)}
                      >
                        <span className="shogi-symbol">{tool.symbol}</span>
                        <span className="shogi-label">{tool.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="shogi-detail-card">
                    <div className="shogi-detail-head">
                      <span className="shogi-detail-name">{selectedTool.name}</span>
                      <span className="shogi-detail-level">{selectedTool.level}</span>
                    </div>
                    <p className="body-copy" style={{ fontSize: 14 }}>
                      {selectedTool.note}
                    </p>
                  </div>
                </div>
              </section>

              {/* SECTION 3: SELECTED WORK (CASE STUDIES) */}
              <section className="scroll-section work-section" data-section-id="work">
                <div className="section-header-row reveal-target">
                  <div>
                    <span className="story-kicker">{liveSettings.workKicker}</span>
                    <h2 className="brush-heading" style={{ fontSize: 38, marginTop: 4 }}>
                      {liveSettings.workHeading}
                    </h2>
                    <p className="story-lead">{liveSettings.workLead}</p>
                  </div>
                    <div className="work-filters" role="tablist" aria-label="Filter work by type">
                    {[
                      { key: 'ALL', label: 'All' },
                      { key: 'SINGLE POST', label: 'Single Posts' },
                      { key: 'INFOGRAPHIC', label: 'Infographics' },
                      { key: 'BANNER DESIGN', label: 'Banners' },
                      { key: 'BRAND SYSTEM', label: 'Brand Kits' },
                    ].map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        role="tab"
                        aria-selected={workFilter === f.key}
                        className={`work-filter-btn ${workFilter === f.key ? 'is-active' : ''}`}
                        onClick={() => setWorkFilter(f.key)}
                      >
                        {f.label}
                      </button>
                    ))}
                    <a
                      href="/work"
                      className="work-filter-btn is-active"
                      style={{ textDecoration: 'none' }}
                    >
                      Open Full Vault →
                    </a>
                  </div>
                </div>

                <div className="work-grid reveal-target reveal-delay-1">
                  {/* Featured Left Card */}
                  <article
                    className="featured-work-card"
                    onClick={() => setActiveStudy(featuredStudy)}
                  >
                    <div className="deckled-frame">
                      {featuredStudy.coverUrl ? (
                        <img
                          src={featuredStudy.coverUrl}
                          alt={featuredStudy.title}
                          style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <CaseStudyVisual styleType={featuredStudy.accentStyle} />
                      )}
                    </div>
                    <span className="eyebrow">{featuredStudy.category}</span>
                    <h3 className="featured-work-title">{featuredStudy.title}</h3>
                    <p className="body-copy" style={{ fontSize: 13.5 }}>
                      {featuredStudy.summary}
                    </p>
                    <span className="work-read-link">
                      Inspect system <ArrowRight size={14} />
                    </span>
                  </article>

                  {/* Right Stacked List */}
                  <div className="work-list">
                    {otherStudies.map((study) => (
                      <button
                        key={study.id}
                        type="button"
                        className="work-list-item"
                        onClick={() => setActiveStudy(study)}
                      >
                        <span className="eyebrow">{study.category}</span>
                        <div className="work-list-title">{study.title}</div>
                        <p className="work-list-summary">{study.summary}</p>
                        <span className="work-list-metric">{study.metric}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            {/* ==================== INTERSTITIAL MATTE GUTTER ==================== */}
            <aside className="interstitial-gutter" aria-label="Story interlude">
              <span className="eyebrow">{liveSettings.interludeKicker}</span>
              <h2 className="brush-heading">{liveSettings.interludeHeading}</h2>
              <p className="body-copy" style={{ fontSize: 15 }}>
                {liveSettings.interludeDesc}
              </p>
            </aside>

            {/* ==================== SCROLL SEGMENT 2 ==================== */}
            <div className="scroll-segment">
              <div className="scroll-trim top">
                <ScrollTrimSvg />
              </div>
              <div className="scroll-trim bottom">
                <ScrollTrimSvg />
              </div>

              {/* SECTION 4: WHAT I DESIGN (WALNUT WOOD CARDS) */}
              <section className="scroll-section specialties-section" data-section-id="specialties">
                <div className="reveal-target">
                  <span className="story-kicker">{liveSettings.specialtiesKicker}</span>
                  <h2 className="brush-heading" style={{ fontSize: 40, marginTop: 4 }}>
                    {liveSettings.specialtiesHeading}
                  </h2>
                  <p className="story-lead">{liveSettings.specialtiesLead}</p>
                </div>

                <div className="wood-cards-row reveal-target reveal-delay-1">
                  {SPECIALTIES.map((card) => (
                    <article key={card.id} className="wood-card">
                      <div className="wood-card-media">
                        <SpecialtyVisual type={card.visualType} />
                      </div>
                      <span className="wood-card-tag">{card.tag}</span>
                      <h3 className="wood-card-title">{card.title}</h3>
                      <ul className="wood-card-list">
                        {card.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>

              {/* SECTION 5: REST OF THE TOOLKIT & FLOATING PILLS */}
              <section className="scroll-section toolkit-section" data-section-id="toolkit">
                <div className="reveal-target">
                  <span className="story-kicker">{liveSettings.toolkitKicker}</span>
                  <h2 className="brush-heading" style={{ fontSize: 38, marginTop: 4 }}>
                    {liveSettings.toolkitHeading}
                  </h2>
                  <p className="story-lead">{liveSettings.toolkitLead}</p>
                </div>

                <div className="toolkit-stage reveal-target reveal-delay-1">
                  <div className="toolkit-shields-grid">
                    {TOOLKIT_SHIELDS.map((item) => (
                      <div key={item} className="shield-tile">
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    {FLOATING_SKILLS.map((pill) => (
                      <span
                        key={pill.label}
                        className="floating-pill"
                        style={{
                          top: pill.top,
                          left: pill.left,
                          transform: `rotate(${pill.rotate}deg)`,
                        }}
                      >
                        {pill.label}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 6: WHAT PEOPLE SAY (BAMBOO + REDACTED QUOTES) */}
              <section
                className="scroll-section testimonials-section"
                data-section-id="testimonials"
              >
                <div className="bamboo-transition reveal-target">
                  <img
                    src="/images/bamboo-crane.jpg"
                    alt="Sumi-e ink-wash bamboo and flying crane"
                    className="bamboo-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="eyebrow" style={{ opacity: 0.7 }}>
                    TRUSTED BY TOP 1% CREATORS
                  </span>
                </div>

                <div className="testimonials-content reveal-target reveal-delay-1">
                  <div>
                    <span className="story-kicker" style={{ marginBottom: 6 }}>
                      {liveSettings.testimonialsKicker}
                    </span>
                    <h2 className="brush-heading crimson-underline" style={{ fontSize: 38 }}>
                      {liveSettings.testimonialsHeading}
                    </h2>
                  </div>
                  <div className="horizon-rule" />

                  <div className="testimonials-grid">
                    {liveTestimonials.map((item) => (
                      <article key={item.id} className="testimonial-card">
                        <div className="fake-quote-wrap">
                          <span className="fake-quote-text">{item.fakeQuote}</span>
                          <span className="just-kidding">just kidding</span>
                        </div>
                        <p className="real-quote">{item.realQuote}</p>
                        <div className="quote-author">
                          {item.author}
                          <span className="quote-role">{item.role}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 7: RESULTS (INK-BRUSH REVEAL) */}
              <section className="scroll-section results-section" data-section-id="results">
                <div className="reveal-target">
                  <span className="story-kicker">{liveSettings.resultsKicker}</span>
                  <h2 className="brush-heading" style={{ fontSize: 40, marginTop: 4 }}>
                    {liveSettings.resultsHeading}
                  </h2>
                  <p className="story-lead">{liveSettings.resultsLead}</p>
                </div>

                <div className="results-ink-canvas reveal-target reveal-delay-1">
                  <InkBrushSweep progress={1} />
                  <div className="results-grid">
                    {RESULTS_PROOF.map((stat) => (
                      <div key={stat.label} className="results-stat-item">
                        <div className="result-item-label">{stat.label}</div>
                        <p className="result-item-sub">{stat.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 8: EXPLORE (INTERACTIVE ENSO CIRCLE GATE) */}
              <section className="scroll-section explore-section" data-section-id="explore">
                <div className="reveal-target">
                  <EnsoExplorer />
                </div>
              </section>

              {/* SECTION 9: CONTACT & REASONS CAROUSEL */}
              <section className="scroll-section contact-section" data-section-id="contact">
                <div className="contact-card reveal-target">
                  <div>
                    <span className="story-kicker">{liveSettings.contactKicker}</span>
                    <div className="gazi-signature" style={{ marginTop: 4 }}>
                      Gazi Al Sahab
                    </div>
                    <h2 className="brush-heading" style={{ fontSize: 34, marginTop: 2 }}>
                      {liveSettings.contactHeading}
                    </h2>
                  </div>

                  {submitted ? (
                    <div
                      className="shogi-detail-card"
                      style={{
                        padding: '22px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          color: 'var(--crimson)',
                          fontWeight: 600,
                        }}
                      >
                        <CheckCircle2 size={22} />
                        Inquiry received — Gazi will reply within 24 hours.
                      </div>
                      <p className="body-copy" style={{ fontSize: 14 }}>
                        Thanks, <strong>{formState.name}</strong>! Your brief for{' '}
                        <strong>{formState.service}</strong> ({formState.volume}) is logged.
                      </p>
                      <button
                        type="button"
                        className="btn-brush-oval"
                        onClick={() => setSubmitted(false)}
                        style={{ alignSelf: 'flex-start', fontSize: 12, padding: '8px 18px' }}
                      >
                        SEND ANOTHER BRIEF
                      </button>
                    </div>
                  ) : (
                    <form className="contact-form" onSubmit={handleFormSubmit}>
                      <div className="form-row-2">
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          className="form-input"
                          value={formState.name}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email address"
                          className="form-input"
                          value={formState.email}
                          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        />
                      </div>

                      <select
                        className="form-select"
                        aria-label="What do you need?"
                        value={formState.service}
                        onChange={(e) => setFormState({ ...formState, service: e.target.value })}
                      >
                        <option value="Single Post Design Pack">Single Post Design Pack</option>
                        <option value="Carousel Retainer">Carousel Design Retainer</option>
                        <option value="Infographics Design">Infographics Design</option>
                        <option value="LinkedIn Banner & Brand Kit">
                          LinkedIn Banner &amp; Brand Kit
                        </option>
                        <option value="Full Creator Visual System">
                          Full Creator Visual System
                        </option>
                      </select>

                      <select
                        className="form-select"
                        aria-label="Engagement type"
                        value={formState.volume}
                        onChange={(e) => setFormState({ ...formState, volume: e.target.value })}
                      >
                        <option value="One-off project">One-off project</option>
                        <option value="Monthly retainer (12–20 posts)">
                          Monthly retainer (12–20 posts)
                        </option>
                        <option value="Agency white-label partnership">
                          Agency white-label partnership
                        </option>
                      </select>

                      <input
                        type="url"
                        placeholder="Your LinkedIn profile URL (optional)"
                        className="form-input"
                        value={formState.linkedin}
                        onChange={(e) => setFormState({ ...formState, linkedin: e.target.value })}
                      />

                      {submitError && (
                        <div
                          style={{
                            fontSize: 12.5,
                            color: 'var(--crimson)',
                            fontWeight: 500,
                          }}
                        >
                          {submitError}
                        </div>
                      )}

                      <button type="submit" className="btn-send-it" disabled={submitting}>
                        {submitting ? 'SENDING…' : 'SEND IT'}
                      </button>
                    </form>
                  )}

                  {/* Reasons Micro-Carousel */}
                  <div className="reasons-carousel" aria-label="Reasons to work with Gazi">
                    <button
                      type="button"
                      className="reason-nav-btn"
                      aria-label="Previous reason"
                      onClick={() =>
                        setReasonIndex(
                          (prev) => (prev - 1 + REASONS_TO_WORK.length) % REASONS_TO_WORK.length
                        )
                      }
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <p className="reason-text">{REASONS_TO_WORK[reasonIndex]}</p>
                    <button
                      type="button"
                      className="reason-nav-btn"
                      aria-label="Next reason"
                      onClick={() => setReasonIndex((prev) => (prev + 1) % REASONS_TO_WORK.length)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Social Links & Sign-off */}
                  <footer className="contact-footer">
                    <div className="social-links">
                      <a href={liveSettings.linkedinUrl || '#'} target="_blank" rel="noreferrer">
                        LinkedIn
                      </a>
                      <a href={liveSettings.behanceUrl || '#'} target="_blank" rel="noreferrer">
                        Behance
                      </a>
                      <a href={liveSettings.dribbbleUrl || '#'} target="_blank" rel="noreferrer">
                        Dribbble
                      </a>
                      <a href={`mailto:${liveSettings.email || 'alsahab890@gmail.com'}`}>
                        Email
                      </a>
                      <a href="/admin">Admin</a>
                    </div>
                    <span style={{ color: 'var(--ink-subtle)' }}>
                      Crafted for Gazi Al Sahab
                    </span>
                  </footer>
                </div>
              </section>

              {/* Closing Crimson Lacquer Roller */}
              <div className="lacquer-roller right" aria-hidden="true">
                <div className="lacquer-roller-band" />
                <div className="lacquer-roller-motif">千のデザイン・完</div>
                <div className="lacquer-roller-band" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <CaseStudyModal
        study={activeStudy}
        onClose={() => setActiveStudy(null)}
        onBookSimilar={() => scrollToSection('contact')}
      />
    </>
  );
}

export default App;
