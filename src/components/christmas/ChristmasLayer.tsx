import treeScene from '@/assets/christmas-tree-scene.webp';
import giftsImg from '@/assets/christmas-gifts.webp';
import { useEffect, useRef, useState } from 'react';
import { isChristmasSeasonActive } from '@/lib/christmasSeason';

const COLORS = ['#8B1E2D', '#D4AF62', '#075638', '#FAF7F0'];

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
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('xmas', active);
    return () => root.classList.remove('xmas');
  }, [active]);
  if (!active) return null;
  return <Lights />;
};

// Pontos de luz sobre a árvore da imagem (em % da cena)
const TREE_SPARKLES = [
  [72,22],[76,30],[80,38],[70,40],[74,50],[84,52],[68,60],[78,62],[88,66],[73,72],[82,76],[66,76],
];

// Neve leve só na área da árvore (lado direito, fora do texto): [x%, atraso, duração]
const FLAKES = [[64,0,9],[72,3,11],[80,1.5,10],[88,5,12],[94,2.5,9.5],[68,6,11.5],[76,4,10.5],[84,7,12],[91,8,11]];

/** Cena principal: árvore e presentes, com texto à esquerda. */
export const ChristmasBanner = () => {
  const active = useChristmasActive();
  if (!active) return null;
  return (
    <div className="xmas-hero relative overflow-hidden rounded-2xl aspect-[2/1] sm:aspect-[3/1] max-h-72 w-full">
      <img src={treeScene} alt="Árvore de Natal decorada com presentes" width={1536} height={768}
        className="absolute inset-0 h-full w-full object-cover object-right" />
      <div aria-hidden className="absolute inset-0 xmas-hero-shade" />
      {TREE_SPARKLES.map(([x, y], i) => (
        <span key={i} aria-hidden className="xmas-sparkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.53) % 3}s` }} />
      ))}
      <span aria-hidden className="xmas-star-glow" />
      {FLAKES.map(([x, d, t], i) => (
        <span key={`f${i}`} aria-hidden className={`xmas-flake ${i > 5 ? 'hidden sm:block' : ''}`}
          style={{ left: `${x}%`, animationDuration: `${t}s`, animationDelay: `${d}s` }} />
      ))}
      <div className="relative z-10 flex h-full flex-col justify-center gap-1 px-4 sm:px-8 max-w-[60%]">
        <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] xmas-gold-text">Temporada de Natal</span>
        <p className="text-lg sm:text-3xl font-bold xmas-gold-shine leading-tight">Boas Festas!</p>
        <p className="text-[11px] sm:text-sm xmas-snow-text">Feche o ano com chave de ouro — cada pedido conta.</p>
        <div aria-hidden className="mt-2 h-px w-24 sm:w-40 gold-hairline" />
      </div>
    </div>
  );
};

/** Presentes discretos no fim da página. */
export const ChristmasFooter = () => {
  const active = useChristmasActive();
  if (!active) return null;
  return (
    <div aria-hidden className="pointer-events-none flex items-end justify-center gap-3 pt-4 pb-2">
      <div className="h-px flex-1 max-w-32 gold-hairline mb-6" />
      <img src={giftsImg} alt="" width={360} height={360} loading="lazy" className="xmas-gifts h-20 w-20 sm:h-24 sm:w-24 object-contain" />
      <div className="h-px flex-1 max-w-32 gold-hairline mb-6" />
    </div>
  );
};
