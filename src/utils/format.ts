/** Zahl mit deutschem Dezimaltrennzeichen formatieren */
export function fmt(n: number, decimals = 0): string {
  if (!isFinite(n) || isNaN(n)) return '—';
  return n.toFixed(decimals).replace('.', ',');
}

/** Energiemenge: Wh oder kWh */
export function fmtWh(wh: number): string {
  if (wh >= 1000) return fmt(wh / 1000, 2) + ' kWh';
  return fmt(wh, 0) + ' Wh';
}

/** Kapazität in Ah */
export function fmtAh(ah: number): string {
  return fmt(ah, 0) + ' Ah';
}
