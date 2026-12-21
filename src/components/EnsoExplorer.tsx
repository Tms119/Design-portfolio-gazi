import React, { useRef, useState } from 'react';
import { PROCESS_STEPS } from '../data/portfolio';

export const EnsoExplorer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const strokeLengthRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (unlocked) return;
    setDrawing(true);
    const pt = getCoords(e);
    lastPointRef.current = pt;
    strokeLengthRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || unlocked) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const last = lastPointRef.current;
    if (!canvas || !ctx || !last) return;

    const pt = getCoords(e);
    const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
    strokeLengthRef.current += dist;

    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = '#8b2a22';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();

    lastPointRef.current = pt;

    if (strokeLengthRef.current > 240) {
      setUnlocked(true);
      setDrawing(false);
    }
  };

  const handlePointerUp = () => {
    setDrawing(false);
    lastPointRef.current = null;
  };

  return (
    <div className="enso-container">
      <span className="story-kicker">CHAPTER 08 · THE RITUAL</span>

      {!unlocked ? (
        <>
          <div className="enso-pad">
            <svg viewBox="0 0 310 310" width="310" height="310" aria-hidden="true">
              <path
                d="M155 24 C228 24, 286 82, 286 155 C286 228, 228 286, 155 286 C82 286, 24 228, 24 155 C24 106, 50 64, 90 42"
                fill="none"
                stroke="#2c2c27"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="12 10"
                opacity="0.32"
              />
            </svg>
            <canvas
              ref={canvasRef}
              width={310}
              height={310}
              className="enso-draw-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            />
            <div className="enso-center-copy">
              <h2 className="brush-heading" style={{ fontSize: 28 }}>
                STILL CURIOUS?
              </h2>
              <p className="body-copy" style={{ fontSize: 14, marginTop: 8 }}>
                Draw a circle inside the brush ring to unlock Gazi&apos;s 4-step workflow.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-brush-oval"
            onClick={() => setUnlocked(true)}
            style={{ fontSize: 12, padding: '9px 20px' }}
          >
            OR CLICK TO UNLOCK PROCESS
          </button>
        </>
      ) : (
        <>
          <h2 className="brush-heading" style={{ fontSize: 34 }}>
            HOW GAZI SHIPS <span style={{ color: 'var(--crimson)' }}>FAST</span>
          </h2>
          <div className="process-grid">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="process-step-card">
                <div className="process-step-num">{item.step}</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: '4px 0 6px' }}>
                  {item.title}
                </h3>
                <p className="body-copy" style={{ fontSize: 13.5 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
