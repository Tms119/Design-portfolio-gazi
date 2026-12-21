import React, { useEffect, useState } from 'react';

interface PreloaderProps {
  onFinish: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onFinish }) => {
  const [percent, setPercent] = useState(0);
  const [phase, setPhase] = useState<'counting' | 'fading-badge' | 'unrolling' | 'done'>(
    'counting'
  );

  useEffect(() => {
    const start = performance.now();
    const countDuration = 820;
    let raf = 0;
    let t1 = 0;
    let t2 = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('fading-badge');
        t1 = window.setTimeout(() => {
          setPhase('unrolling');
          t2 = window.setTimeout(() => {
            setPhase('done');
            onFinish();
          }, 920);
        }, 160);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onFinish]);

  if (phase === 'done') return null;

  const isUnrolling = phase === 'unrolling';
  const hideBadge = phase === 'fading-badge' || phase === 'unrolling';

  return (
    <div
      className={`preloader ${isUnrolling ? 'is-unrolling' : ''}`}
      aria-hidden={isUnrolling}
    >
      {/* Left half-curtain with physically attached full-height crimson roller on its inner edge */}
      <div className="preloader-curtain left">
        <div className="preloader-curtain-roller left">
          <span className="preloader-roller-cap top" />
          <span className="preloader-roller-cap bottom" />
        </div>
      </div>

      {/* Right half-curtain with physically attached full-height crimson roller on its inner edge */}
      <div className="preloader-curtain right">
        <div className="preloader-curtain-roller right">
          <span className="preloader-roller-cap top" />
          <span className="preloader-roller-cap bottom" />
        </div>
      </div>

      {/* Centered Hanko / Brush counter badge */}
      <div className={`preloader-badge ${hideBadge ? 'is-hidden' : ''}`}>
        <div className="preloader-badge-ring">
          <span className="preloader-percent">{percent}</span>
        </div>
        <span className="preloader-caption">Gazi Al Sahab · worth the wait</span>
      </div>
    </div>
  );
};
