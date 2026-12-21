import React, { useEffect, useRef } from 'react';

interface InkPoint {
  x: number;
  y: number;
  alpha: number;
  size: number;
}

export const InkTrailCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const points: InkPoint[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      points.push({
        x: e.clientX,
        y: e.clientY,
        alpha: 0.32,
        size: 3.4,
      });
      if (points.length > 36) points.shift();
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = `rgba(139, 42, 34, ${curr.alpha.toFixed(3)})`;
        ctx.lineWidth = curr.size;
        ctx.lineCap = 'round';
        ctx.stroke();

        curr.alpha *= 0.91;
        curr.size *= 0.96;
      }

      while (points.length > 0 && points[0].alpha < 0.02) {
        points.shift();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ink-trail-canvas" aria-hidden="true" />;
};
