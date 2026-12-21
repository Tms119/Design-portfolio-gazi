import React, { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { CaseStudy } from '../data/portfolio';
import { CaseStudyVisual } from './SumiArt';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onBookSimilar: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  study,
  onClose,
  onBookSimilar,
}) => {
  useEffect(() => {
    if (!study) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-study-title"
      onClick={onClose}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close case study"
        >
          <X size={18} />
        </button>

        <div>
          <span className="eyebrow">{study.category}</span>
          <h2 id="modal-study-title" className="featured-work-title" style={{ marginTop: 6 }}>
            {study.title}
          </h2>
          <p className="body-copy" style={{ fontSize: 15 }}>
            {study.summary}
          </p>
        </div>

        <div className="deckled-frame" style={{ marginBottom: 0 }}>
          <CaseStudyVisual styleType={study.accentStyle} />
        </div>

        <div className="modal-tags">
          <span className="proof-chip" style={{ borderColor: 'var(--crimson)', color: 'var(--crimson)' }}>
            {study.metric}
          </span>
          {study.tools.map((tool) => (
            <span key={tool} className="proof-chip">
              {tool}
            </span>
          ))}
        </div>

        <div className="modal-grid-2">
          <div className="modal-box">
            <span className="eyebrow">THE CHALLENGE</span>
            <p className="body-copy" style={{ fontSize: 13.5, marginTop: 6 }}>
              {study.challenge}
            </p>
          </div>
          <div className="modal-box">
            <span className="eyebrow">GAZI&apos;S APPROACH</span>
            <p className="body-copy" style={{ fontSize: 13.5, marginTop: 6 }}>
              {study.approach}
            </p>
          </div>
        </div>

        <div className="modal-box">
          <span className="eyebrow">DELIVERABLES</span>
          <div className="modal-tags" style={{ marginTop: 8 }}>
            {study.deliverables.map((item) => (
              <span key={item} className="proof-chip">
                {item}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button type="button" className="btn-brush-oval" onClick={onClose}>
            CLOSE
          </button>
          <button
            type="button"
            className="btn-brush-primary"
            onClick={() => {
              onClose();
              onBookSimilar();
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            REQUEST SIMILAR WORK <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
