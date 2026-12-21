import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Layers, Search } from 'lucide-react';
import { CASE_STUDIES, CaseStudy } from '../data/portfolio';
import { CaseStudyVisual } from '../components/SumiArt';
import { CaseStudyModal } from '../components/CaseStudyModal';
import '../styles/vault.css';

const CATEGORIES = [
  { key: 'ALL', label: 'All Designs' },
  { key: 'CAROUSEL DESIGN', label: 'Carousels' },
  { key: 'SINGLE POST', label: 'Single Posts' },
  { key: 'INFOGRAPHIC', label: 'Infographics' },
  { key: 'BANNER DESIGN', label: 'Banners' },
  { key: 'BRAND SYSTEM', label: 'Brand Kits' },
];

export const WorkVault: React.FC = () => {
  const [projects, setProjects] = useState<CaseStudy[]>(CASE_STUDIES);
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(CASE_STUDIES.length);
  const [hasMore, setHasMore] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(t);
  }, [query]);

  const fetchProjects = useCallback(
    async (targetPage: number, append: boolean) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          category,
          q: debouncedQuery,
          page: String(targetPage),
          limit: '24',
        });
        const res = await fetch(`/api/projects?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setProjects((prev) => (append ? [...prev, ...(data.projects || [])] : data.projects || []));
        setTotal(data.total ?? 0);
        setHasMore(Boolean(data.hasMore));
        setCategoryCounts(data.categoryCounts || {});
      } catch {
        // Keep fallback
      } finally {
        setLoading(false);
      }
    },
    [category, debouncedQuery]
  );

  useEffect(() => {
    fetchProjects(1, false);
  }, [fetchProjects]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProjects(nextPage, true);
  };

  return (
    <div className="vault-page">
      <header className="vault-topbar">
        <div className="vault-topbar-inner">
          <a href="/" className="vault-brand-link">
            <ArrowLeft size={16} /> GAZI AL SAHAB · HANDSCROLL
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <a href="/#contact" className="btn-brush-primary" style={{ padding: '8px 18px', fontSize: 12 }}>
              BOOK A PROJECT
            </a>
          </div>
        </div>
      </header>

      <main className="vault-container">
        <section className="vault-hero">
          <div>
            <span className="eyebrow">COMPLETE DESIGN ARCHIVE · SCALED FOR 200+ VISUALS</span>
            <h1 className="brush-heading" style={{ fontSize: 'clamp(32px, 4vw, 48px)', marginTop: 6 }}>
              THE DESIGN VAULT
            </h1>
            <p className="body-copy" style={{ maxWidth: 620, marginTop: 6 }}>
              Browse single posts, multi-slide LinkedIn carousels, infographics, and executive
              banners crafted in Figma &amp; Photoshop. Click any carousel to swipe every slide.
            </p>
          </div>
          <div className="proof-chip" style={{ fontSize: 13 }}>
            Showing {projects.length} of {total} designs
          </div>
        </section>

        <section className="vault-controls">
          <div className="work-filters" role="tablist" aria-label="Filter vault by category">
            {CATEGORIES.map((cat) => {
              const count = categoryCounts[cat.key];
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.key}
                  className={`work-filter-btn ${category === cat.key ? 'is-active' : ''}`}
                  onClick={() => {
                    setCategory(cat.key);
                    setPage(1);
                  }}
                >
                  {cat.label}
                  {typeof count === 'number' ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>

          <div className="vault-search-wrap">
            <Search size={15} className="vault-search-icon" />
            <input
              type="search"
              placeholder="Search carousels, infographics, banners…"
              className="vault-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </section>

        {projects.length === 0 && !loading ? (
          <div className="admin-panel-card" style={{ textAlign: 'center', padding: 48 }}>
            <p className="body-copy">No designs matched that filter or search query.</p>
          </div>
        ) : (
          <section className="vault-grid" aria-label="Portfolio designs">
            {projects.map((study) => {
              const slideCount = study.slides?.length || 0;
              const cover = study.coverUrl || study.slides?.[0] || '';
              return (
                <button
                  key={study.id}
                  type="button"
                  className="vault-card"
                  onClick={() => setActiveStudy(study)}
                >
                  <div className="vault-card-media">
                    {cover ? (
                      <img
                        src={cover}
                        alt={study.title}
                        className="vault-card-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <CaseStudyVisual styleType={study.accentStyle} />
                    )}
                    {slideCount > 1 && (
                      <span className="vault-slides-badge">
                        <Layers size={12} /> {slideCount} Slides
                      </span>
                    )}
                  </div>
                  <div className="vault-card-body">
                    <span className="eyebrow">{study.category}</span>
                    <div className="vault-card-title">{study.title}</div>
                    <p className="vault-card-summary">{study.summary}</p>
                    <div className="vault-card-footer">
                      <span>{study.metric}</span>
                      <span>Inspect →</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}

        {hasMore && (
          <div className="vault-load-more">
            <button
              type="button"
              className="btn-brush-primary"
              disabled={loading}
              onClick={handleLoadMore}
            >
              {loading ? 'LOADING MORE…' : `LOAD MORE DESIGNS (${total - projects.length} LEFT)`}
            </button>
          </div>
        )}
      </main>

      <CaseStudyModal
        study={activeStudy}
        onClose={() => setActiveStudy(null)}
        onBookSimilar={() => {
          window.location.href = '/#contact';
        }}
      />
    </div>
  );
};
