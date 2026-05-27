import type { BatterieSettings, BatteryType, BatteryVoltage } from '../../types'
import { BATTERY_CONFIG, calcRequiredBatteryAh } from '../../utils/calculations'
import { fmt, fmtAh, fmtWh } from '../../utils/format'

interface Props {
  settings: BatterieSettings
  totalWhDay: number
  onChange: (s: BatterieSettings) => void
}

export default function BatterieTab({ settings, totalWhDay, onChange }: Props) {
  const { type, systemVoltage, autonomyDays, chargeEfficiency } = settings
  const cfg = BATTERY_CONFIG[type]

  const ah = totalWhDay > 0
    ? calcRequiredBatteryAh(totalWhDay, autonomyDays, systemVoltage, cfg.dod, chargeEfficiency)
    : null

  function set<K extends keyof BatterieSettings>(key: K, value: BatterieSettings[K]) {
    onChange({ ...settings, [key]: value })
  }

  return (
    <div className="grid-2">
      {/* Parameter */}
      <div className="card">
        <div className="section-title">Parameter</div>
        <div className="stack">
          <div className="form-group">
            <label htmlFor="batt-type">Batterietyp</label>
            <select
              id="batt-type"
              value={type}
              onChange={(e) => set('type', e.target.value as BatteryType)}
            >
              {Object.entries(BATTERY_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label} — {v.dod * 100} % Entladetiefe
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="batt-voltage">Systemspannung</label>
            <select
              id="batt-voltage"
              value={systemVoltage}
              onChange={(e) => set('systemVoltage', Number(e.target.value) as BatteryVoltage)}
            >
              <option value={12}>12 V</option>
              <option value={24}>24 V</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="batt-days">
              Autonomie ohne Laden: <strong>{autonomyDays} {autonomyDays === 1 ? 'Tag' : 'Tage'}</strong>
            </label>
            <input
              id="batt-days"
              type="range"
              min={1}
              max={7}
              step={1}
              value={autonomyDays}
              onChange={(e) => set('autonomyDays', Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="batt-eff">
              Ladefaktor / Wirkungsgrad: <strong>{Math.round(chargeEfficiency * 100)} %</strong>
            </label>
            <input
              id="batt-eff"
              type="range"
              min={70}
              max={99}
              step={1}
              value={Math.round(chargeEfficiency * 100)}
              onChange={(e) => set('chargeEfficiency', Number(e.target.value) / 100)}
            />
          </div>
        </div>
      </div>

      {/* Ergebnis */}
      <div className="card">
        <div className="section-title">Ergebnis</div>
        <div className="stack">
          <div className="metric">
            <div className="metric__label">Tagesverbrauch</div>
            <div className="metric__value">{fmtWh(totalWhDay)}</div>
          </div>

          <div className="metric">
            <div className="metric__label">Benötigte Kapazität</div>
            <div className="metric__value metric__value--amber">
              {ah !== null ? fmtAh(ah) : '—'}
            </div>
            {ah !== null && (
              <div className="metric__sub">
                {fmtWh(ah * systemVoltage)} bei {systemVoltage} V
              </div>
            )}
          </div>

          <div className="metric">
            <div className="metric__label">Entladetiefe (DoD)</div>
            <div className="metric__value">{fmt(cfg.dod * 100, 0)} %</div>
          </div>

          <div className="hint">{cfg.hint}</div>
        </div>
      </div>
    </div>
  )
}
