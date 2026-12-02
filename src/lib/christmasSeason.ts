// Temporada de Natal: 1/12 00:00 até 25/12 23:59:59 (America/Sao_Paulo), todo ano.
export function getSaoPauloParts(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

export function isChristmasSeasonActive(now: Date = new Date()): boolean {
  const { month, day } = getSaoPauloParts(now);
  return month === 12 && day >= 1 && day <= 25;
}
