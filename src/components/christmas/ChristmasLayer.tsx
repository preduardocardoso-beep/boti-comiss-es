import { useEffect, useRef, useState } from 'react';
import { isChristmasSeasonActive } from '@/lib/christmasSeason';

const COLORS = ['#A51F32', '#D6B36A', '#176B45', '#FFE8B0'];

function useChristmasActive() {
  const [active, setActive] = useState(() => isChristmasSeasonActive());
  useEffect(() => {
    const check = () => setActive(isChristmasSeasonActive());
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return active;
}

const Lights = () => {
  const count = typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 28;
  return (
    <div aria-hidden className="xmas-lights">
      <svg className="xmas-wire" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 2 Q 2.5 7 5 2 T 10 2 T 15 2 T 20 2 T 25 2 T 30 2 T 35 2 T 40 2 T 45 2 T 50 2 T 55 2 T 60 2 T 65 2 T 70 2 T 75 2 T 80 2 T 85 2 T 90 2 T 95 2 T 100 2"
          fill="none" stroke="#103C2B" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="xmas-bulb" style={{
          left: `${((i + 0.5) / count) * 100}%`,
          ['--bulb' as string]: COLORS[i % COLORS.length],
          animationDelay: `${(i * 0.37) % 2.6}s, ${(i * 0.13) % 1}s`,
          animationDuration: `${2.2 + ((i * 7) % 5) * 0.4}s, 0.9s`,
        }} />
      ))}
    </div>
  );
};

const Snow = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const n = w < 640 ? 28 : 60;
    const flakes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.2,
      s: 0.3 + Math.random() * 0.8, d: Math.random() * Math.PI * 2,
    }));
    const tick = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(250,250,247,0.75)';
        for (const f of flakes) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.3;
          if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] opacity-60" />;
};

export const ChristmasLayer = () => {
  const active = useChristmasActive();
  if (!active) return null;
  return (<><Lights /><Snow /></>);
};

/** Faixa elegante para o Dashboard (some sozinha após 25/12). */
export const ChristmasBanner = () => {
  const active = useChristmasActive();
  if (!active) return null;
  return (
    <div className="xmas-banner relative overflow-hidden rounded-xl px-4 py-3">
      <div className="relative z-10 flex items-center gap-3">
        <svg aria-hidden width="34" height="34" viewBox="0 0 40 40">
          <defs><radialGradient id="orn" cx="35%" cy="30%"><stop offset="0" stopColor="#FFE8B0" /><stop offset=".45" stopColor="#D6B36A" /><stop offset="1" stopColor="#7a5c1e" /></radialGradient></defs>
          <rect x="17" y="2" width="6" height="5" rx="1" fill="#D6B36A" />
          <circle cx="20" cy="22" r="15" fill="url(#orn)" />
          <ellipse cx="14" cy="16" rx="4" ry="2.5" fill="#fff" opacity=".55" />
        </svg>
        <div>
          <p className="text-sm font-semibold xmas-gold-text">Boas Festas!</p>
          <p className="text-xs xmas-snow-text">Feche o ano com chave de ouro — cada pedido conta.</p>
        </div>
      </div>
    </div>
  );
};
