import { useEffect, useRef } from 'react';

interface Pulse {
  axis: 'x' | 'y';
  track: number;
  pos: number;
  speed: number;
  length: number;
  dir: 1 | -1;
}

export function BackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spacing = 44;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pulses: Pulse[] = [];

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        dot: styles.getPropertyValue('--grid-dot').trim() || 'rgba(246,245,242,0.1)',
        active: styles.getPropertyValue('--grid-dot-active').trim() || 'rgba(126,192,182,0.5)',
        pulse: styles.getPropertyValue('--grid-pulse').trim() || 'rgba(126,192,182,0.45)',
      };
    };

    let colors = readThemeColors();

    const seedPulses = () => {
      const cols = Math.max(2, Math.floor(width / spacing));
      const rows = Math.max(2, Math.floor(height / spacing));
      pulses = Array.from({ length: 6 }, (_, i) => {
        const axis = i % 2 === 0 ? 'x' : 'y';
        const track =
          axis === 'x'
            ? (Math.floor(Math.random() * rows) + 1) * spacing
            : (Math.floor(Math.random() * cols) + 1) * spacing;
        return {
          axis,
          track,
          pos: Math.random() * (axis === 'x' ? width : height),
          speed: 0.55 + Math.random() * 0.75,
          length: 68 + Math.random() * 76,
          dir: Math.random() > 0.5 ? 1 : -1,
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedPulses();
      if (prefersReduced) {
        drawFrame(false);
      }
    };

    const drawFrame = (animatePulses: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural dot matrix with cursor illumination
      const radiusSq = 210 * 210;
      for (let y = spacing; y < height; y += spacing) {
        for (let x = spacing; x < width; x += spacing) {
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const proximity = 1 - Math.sqrt(distSq) / 210;
            ctx.fillStyle = colors.active;
            ctx.globalAlpha = 0.25 + proximity * 0.75;
            const r = 1.15 + proximity * 1.15;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = colors.dot;
            ctx.globalAlpha = 0.75;
            ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
          }
        }
      }

      if (animatePulses) {
        ctx.lineWidth = 1.1;
        for (const p of pulses) {
          p.pos += p.speed * p.dir;
          const limit = p.axis === 'x' ? width : height;
          if (p.dir === 1 && p.pos - p.length > limit) {
            p.pos = -p.length;
          } else if (p.dir === -1 && p.pos + p.length < 0) {
            p.pos = limit + p.length;
          }

          ctx.globalAlpha = 0.42;
          if (p.axis === 'x') {
            const x1 = p.pos;
            const x2 = p.pos - p.length * p.dir;
            const grad = ctx.createLinearGradient(x1, p.track, x2, p.track);
            grad.addColorStop(0, colors.pulse);
            grad.addColorStop(1, 'transparent');
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(x1, p.track);
            ctx.lineTo(x2, p.track);
            ctx.stroke();
          } else {
            const y1 = p.pos;
            const y2 = p.pos - p.length * p.dir;
            const grad = ctx.createLinearGradient(p.track, y1, p.track, y2);
            grad.addColorStop(0, colors.pulse);
            grad.addColorStop(1, 'transparent');
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(p.track, y1);
            ctx.lineTo(p.track, y2);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    const themeObserver = new MutationObserver(() => {
      colors = readThemeColors();
      if (prefersReduced) drawFrame(false);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      themeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
