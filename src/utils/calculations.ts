import type { BatteryType, Cable, CableResult } from '../types';

// Kupferleitfähigkeit in m/(Ω·mm²)
const COPPER_CONDUCTIVITY = 56;

// Normquerschnitte nach DIN VDE (mm²)
export const STD_SECTIONS = [0.5, 0.75, 1.0, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50];

// Genormte Sicherungsgrößen (A)
export const FUSE_SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 35, 40, 50, 60, 80, 100];

export const BATTERY_CONFIG: Record<BatteryType, { label: string; dod: number; hint: string }> = {
  lifepo4: {
    label: 'LiFePO4',
    dod: 0.8,
    hint: 'LiFePO4: Kein Memory-Effekt, 3000–6000 Ladezyklen, thermisch sicher. Empfohlen für Neuinstallationen.',
  },
  agm: {
    label: 'AGM',
    dod: 0.5,
    hint: 'AGM: Wartungsfrei und auslaufsicher. Für lange Lebensdauer max. 50 % Entladetiefe einhalten.',
  },
  gel: {
    label: 'Gel',
    dod: 0.5,
    hint: 'Gel: Temperaturrobust und tiefentladefest. Wie AGM max. 50 % Entladetiefe für optimale Lebensdauer.',
  },
};

export const PSH_PRESETS = [
  { label: 'Deutschland Nord', psh: 3.0 },
  { label: 'Deutschland Süd', psh: 3.8 },
  { label: 'Österreich / Schweiz', psh: 3.5 },
  { label: 'Italien / Südfrankreich', psh: 4.5 },
  { label: 'Spanien / Portugal', psh: 5.0 },
];

/** Nächstgrößeren Normquerschnitt ermitteln */
export function nextStandardSection(minMm2: number): number | null {
  return STD_SECTIONS.find((s) => s >= minMm2) ?? null;
}

/** Nächstgrößere genormte Sicherung ermitteln (mit 10 % Reserve) */
export function nextFuseSize(currentA: number): number {
  return FUSE_SIZES.find((f) => f >= currentA * 1.1) ?? 100;
}

/** Tatsächlichen Spannungsfall berechnen (V) */
export function calcVoltageDrop(lengthM: number, currentA: number, sectionMm2: number): number {
  return (2 * lengthM * currentA) / (COPPER_CONDUCTIVITY * sectionMm2);
}

/** Mindestquerschnitt berechnen (mm²) */
export function calcMinSection(
  lengthM: number,
  currentA: number,
  voltageV: number,
  maxDropPct: number,
): number {
  return (2 * lengthM * currentA) / (COPPER_CONDUCTIVITY * voltageV * (maxDropPct / 100));
}

/** Vollständige Leitungsberechnung */
export function calcCable(cable: Cable): CableResult {
  const currentA = cable.useWatts ? cable.watts / cable.systemV : cable.ampere;
  const minSectionMm2 = calcMinSection(cable.length, currentA, cable.systemV, cable.dropPct);
  const recSectionMm2 = nextStandardSection(minSectionMm2);
  const dropV = recSectionMm2 !== null
    ? calcVoltageDrop(cable.length, currentA, recSectionMm2)
    : null;
  const dropPct = dropV !== null ? (dropV / cable.systemV) * 100 : null;
  const fuseA = nextFuseSize(currentA);
  return { currentA, minSectionMm2, recSectionMm2, dropV, dropPct, fuseA };
}

/** Benötigte Batteriekapazität in Ah */
export function calcRequiredBatteryAh(
  totalWhPerDay: number,
  autonomyDays: number,
  systemVoltage: number,
  dod: number,
  chargeEfficiency: number,
): number {
  return (totalWhPerDay * autonomyDays) / (systemVoltage * dod * chargeEfficiency);
}

/** Benötigte Solarleistung in Wp */
export function calcRequiredSolarWp(
  totalWhPerDay: number,
  psh: number,
  systemEfficiency: number,
): number {
  if (psh <= 0 || systemEfficiency <= 0) return 0;
  return totalWhPerDay / (psh * systemEfficiency);
}
