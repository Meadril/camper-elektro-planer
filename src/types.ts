export type SystemVoltage = 12 | 24 | 230;
export type BatteryType = 'lifepo4' | 'agm' | 'gel';
export type BatteryVoltage = 12 | 24;
export type MaxDropPct = 1 | 3 | 5;
export type Tab = 'verbraucher' | 'batterie' | 'leitungen' | 'solar' | 'uebersicht';

export interface Consumer {
  id: number;
  name: string;
  voltage: SystemVoltage;
  watts: number;
  hours: number;
}

export interface Cable {
  id: number;
  name: string;
  useWatts: boolean;
  systemV: SystemVoltage;
  watts: number;
  ampere: number;
  length: number;
  dropPct: MaxDropPct;
}

export interface CableResult {
  currentA: number;
  minSectionMm2: number;
  recSectionMm2: number | null;
  dropV: number | null;
  dropPct: number | null;
  fuseA: number;
}

export interface BatterieSettings {
  type: BatteryType;
  systemVoltage: BatteryVoltage;
  autonomyDays: number;
  chargeEfficiency: number;
}

export interface SolarSettings {
  regionPsh: number;
  customPsh: string;
  systemEfficiency: number;
  panelWp: number;
}

export interface AppState {
  consumers: Consumer[];
  cables: Cable[];
  batterie: BatterieSettings;
  solar: SolarSettings;
}
