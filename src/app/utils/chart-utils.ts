/**
 * Shared formatting and scaling helpers for custom SVG/HTML charts.
 */

export function formatCompactAmount(value: number, symbol: string = ''): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const suffix = symbol ? ` ${symbol}` : '';

  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}M${suffix}`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1).replace(/\.0$/, '')}k${suffix}`;
  }
  return `${sign}${Math.round(abs)}${suffix}`;
}

export function getNiceTicks(maxValue: number, tickCount: number = 4): number[] {
  if (maxValue <= 0 || isNaN(maxValue)) return [0];

  const roughStep = maxValue / (tickCount - 1);
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const residual = roughStep / magnitude;

  let niceMultiplier = 1;
  if (residual > 5) niceMultiplier = 10;
  else if (residual > 2) niceMultiplier = 5;
  else if (residual > 1) niceMultiplier = 2;

  const step = niceMultiplier * magnitude;
  const ticks: number[] = [];
  for (let i = 0; i < tickCount; i++) {
    ticks.push(Math.round(i * step));
  }
  return ticks;
}

