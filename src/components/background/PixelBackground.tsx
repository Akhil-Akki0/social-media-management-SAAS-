import { useEffect, useRef } from 'react';
import type { PixelTheme } from '../../types';

interface PixelBackgroundProps {
  theme: PixelTheme;
  animated: boolean;
  intensity?: number; // 0.3 - 1.0
  mode?: 'prominent' | 'subtle';
}

type RgbTuple = [number, number, number];

function hexToRgb(hex: string): RgbTuple {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

// Exact 7-stop palettes from Pixel_Background_94a1bd6b.html
const THEME_PALETTES: Record<PixelTheme, RgbTuple[]> = {
  nebula: ['#07051a', '#150b3d', '#2d1478', '#5b2bd6', '#a855f7', '#f0abfc', '#7cf5ff'].map(
    hexToRgb
  ),
  ocean: ['#020617', '#06203a', '#0b4a6f', '#0e7fa8', '#22d3ee', '#a5f3fc', '#ffffff'].map(
    hexToRgb
  ),
  sunset: ['#10040f', '#3b0a2e', '#7a1236', '#d1304a', '#fb7185', '#fdba74', '#fff1c2'].map(
    hexToRgb
  ),
  matrix: ['#020a06', '#06240f', '#0b5a22', '#16a34a', '#4ade80', '#bbf7d0', '#f0fff4'].map(
    hexToRgb
  ),
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

interface Particle {
  x: number;
  y: number;
  v: number;
  w: number;
  c: number;
}

interface Star {
  x: number;
  y: number;
  p: number;
  s: number;
}

export function PixelBackground({
  theme,
  animated,
  intensity = 0.85,
  mode = 'prominent',
}: PixelBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef({ theme, animated, intensity });
  configRef.current = { theme, animated, intensity };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext('2d', { alpha: false });
    if (!cx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;

    let W = 0;
    let H = 0;
    let px = 4;
    let img: ImageData;
    let data: Uint8ClampedArray;
    let rafId = 0;
    let lastRender = 0;

    const parts: Particle[] = [];
    const stars: Star[] = [];
    const mouse = { x: -1, y: -1, tx: -1, ty: -1, s: 0 };

    const mk = (init: boolean): Particle => ({
      x: Math.random() * W,
      y: init ? Math.random() * H : H + 2,
      v: 0.12 + Math.random() * 0.4,
      w: Math.random() * 6.28,
      c: Math.random() < 0.2 ? 6 : 5,
    });

    const resize = () => {
      px = Math.max(4, Math.round(window.innerWidth / 200));
      W = Math.max(1, Math.ceil(window.innerWidth / px));
      H = Math.max(1, Math.ceil(window.innerHeight / px));
      cv.width = W;
      cv.height = H;
      img = cx.createImageData(W, H);
      data = img.data;

      parts.length = 0;
      const partCount = Math.round((W * H) / 450);
      for (let i = 0; i < partCount; i++) {
        parts.push(mk(true));
      }

      stars.length = 0;
      const starCount = Math.round((W * H) / 260);
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: (Math.random() * W) | 0,
          y: (Math.random() * H) | 0,
          p: Math.random() * 6.28,
          s: 0.5 + Math.random() * 1.5,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / px;
      mouse.ty = e.clientY / px;
      mouse.s = 1;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        mouse.tx = touch.clientX / px;
        mouse.ty = touch.clientY / px;
        mouse.s = 1;
      }
    };

    const renderFrame = (ms: number, advanceParticles: boolean) => {
      const { theme: activeTheme, intensity: activeIntensity } = configRef.current;
      const P = THEME_PALETTES[activeTheme] || THEME_PALETTES.nebula;
      const n = P.length - 1;
      const t = ms * 0.0004;
      const intensityScale = Math.max(0.3, Math.min(1, activeIntensity));

      if (mouse.x < 0 && mouse.tx >= 0) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      if (mouse.tx >= 0) {
        mouse.x += (mouse.tx - mouse.x) * 0.12;
        mouse.y += (mouse.ty - mouse.y) * 0.12;
      }
      mouse.s *= 0.995;

      const cxm = W / 2;
      const cym = H / 2;
      const k = 200 / Math.max(1, W);
      let i = 0;

      for (let y = 0; y < H; y++) {
        const Y = y * k;
        const dy = Y - cym * k;
        const bayerRow = (y & 3) * 4;

        for (let x = 0; x < W; x++) {
          const X = x * k;
          const dx = X - cxm * k;
          let v =
            Math.sin(X * 0.045 + t * 2) +
            Math.sin(Y * 0.06 - t * 1.4) +
            Math.sin((X + Y) * 0.03 + t * 1.1) +
            Math.sin(Math.sqrt(dx * dx + dy * dy) * 0.07 - t * 2.4);
          v = (v + 4) / 8;

          if (mouse.tx >= 0 && mouse.s > 0.005) {
            const mx = (x - mouse.x) * k;
            const my = (y - mouse.y) * k;
            const d = Math.sqrt(mx * mx + my * my);
            v +=
              0.55 * mouse.s * Math.exp(-(d * d) / 500) +
              0.12 * Math.sin(d * 0.4 - t * 14) * Math.exp(-(d * d) / 1400) * mouse.s;
          }

          v = Math.pow(Math.min(1, Math.max(0, v)), 1.9) * (1.15 * intensityScale);
          const tt = Math.min(1, v) * (n - 1);
          const b = Math.floor(tt);
          const f = tt - b;
          const idx = Math.min(n, b + (f > BAYER[bayerRow + (x & 3)] ? 1 : 0));
          const c = P[idx];
          data[i++] = c[0];
          data[i++] = c[1];
          data[i++] = c[2];
          data[i++] = 255;
        }
      }

      cx.putImageData(img, 0, 0);

      for (let s = 0; s < stars.length; s++) {
        const st = stars[s];
        const a = 0.5 + 0.5 * Math.sin(t * 6 * st.s + st.p);
        if (a > 0.8) {
          cx.fillStyle = `rgba(255,255,255,${((a - 0.5) * intensityScale).toFixed(2)})`;
          cx.fillRect(st.x, st.y, 1, 1);
        }
      }

      for (let j = 0; j < parts.length; j++) {
        const q = parts[j];
        if (advanceParticles) {
          q.y -= q.v;
          q.x += Math.sin(t * 3 + q.w) * 0.12;
          if (q.y < -2) {
            parts[j] = mk(false);
            continue;
          }
        }
        const col = P[q.c];
        cx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
        cx.fillRect(q.x | 0, q.y | 0, 1, 1);
        cx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.35 * intensityScale).toFixed(2)})`;
        cx.fillRect(q.x | 0, (q.y | 0) + 1, 1, 2);
      }
    };

    const tick = (ms: number) => {
      if (!configRef.current.animated || prefersReduced || document.hidden) {
        rafId = 0;
        return;
      }

      // Throttle subtly on narrow mobile viewports for battery efficiency
      const minStep = window.innerWidth < 768 ? 28 : 16;
      if (!lastRender || ms - lastRender >= minStep) {
        lastRender = ms;
        renderFrame(ms, true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastRender = 0;
      if (configRef.current.animated && !prefersReduced && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        renderFrame(4000, false);
      }
    };

    const onVisibilityChange = () => {
      syncLoop();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      syncLoop();
    };

    const onResize = () => {
      resize();
      renderFrame(performance.now(), false);
    };

    resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [theme, animated, intensity]);

  const isSubtle = mode === 'subtle';

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Exact vignette + scanline veil from Pixel_Background_94a1bd6b.html */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(4, 2, 16, 0.75) 100%), repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.14) 0 1px, transparent 1px 3px)',
        }}
      />

      {/* Calm translucent overlay inside the authenticated Dashboard */}
      {isSubtle && (
        <div className="absolute inset-0 bg-light-background/68 dark:bg-dark-background/64 backdrop-blur-[2px]" />
      )}
    </div>
  );
}
