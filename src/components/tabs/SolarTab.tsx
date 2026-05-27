import type { SolarSettings } from '../../types'
import { PSH_PRESETS, calcRequiredSolarWp } from '../../utils/calculations'
import { fmt, fmtWh } from '../../utils/format'

interface Props {
  settings: SolarSettings
  totalWhDay: number
  onChange: (s: SolarSettings) => void
}

export default function SolarTab({ settings, totalWhDay, onChange }: Props) {
  const { regionPsh, customPsh, systemEfficiency, panelWp } = settings

  const psh = customPsh ? parseFloat(customPsh.replace(',', '.')) : regionPsh
  const neededWp = totalWhDay > 0 ? calcRequiredSolarWp(totalWhDay, psh, systemEfficiency) : 0
  const panelCount = panelWp > 0 ? Math.ceil(neededWp / panelWp) : 0
  const actualYield = panelCount * panelWp * psh * systemEfficiency

  function set<K extends keyof SolarSettings>(key: K, value: SolarSettings[K]) {
    onChange({ ...settings, [key]: value })
  }

  return (
    <div className="grid-2">
      {/* Parameter */}
      <div className="card">
        <div className="section-title">Parameter</div>
        <div className="stack">
          <div className="form-group">
            <label htmlFor="sol-region">Reiseregion (Peak Sun Hours)</label>
            <select
              id="sol-region"
              value={regionPsh}
              onChange={(e) => { set('regionPsh', Number(e.target.value)); set('customPsh', '') }}
            >
              {PSH_PRESETS.map((p) => (
                <option key={p.psh} value={p.psh}>
                  {p.label} — {fmt(p.psh, 1)} h/Tag
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="sol-custom">Eigener PSH-Wert (überschreibt Region)</label>
            <input
              id="sol-custom"
              type="number"
              placeholder={fmt(regionPsh, 1)}
              step="0.1"
              min="0.5"
              value={customPsh}
              onChange={(e) => set('customPsh', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="sol-eff">
              Systemwirkungsgrad: <strong>{Math.round(systemEfficiency * 100)} %</strong>
            </label>
            <input
              id="sol-eff"
              type="range"
              min={50}
              max={95}
              step={1}
              value={Math.round(systemEfficiency * 100)}
              onChange={(e) => set('systemEfficiency', Number(e.target.value) / 100)}
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              Inkl. MPPT-Regler, Kabel, Verschmutzung, Ausrichtung
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="sol-panel">Panel-Nennleistung (Wp)</label>
            <input
              id="sol-panel"
              type="number"
              value={panelWp}
              min={10}
              step={5}
              onChange={(e) => set('panelWp', Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* Ergebnis */}
      <div className="card">
        <div className="section-title">Ergebnis</div>
        <div className="stack">
          <div className="metric">
            <div className="metric__label">Peak Sun Hours (PSH)</div>
            <div className="metric__value">{fmt(psh, 1)} h/Tag</div>
          </div>

          <div className="metric">
            <div className="metric__label">Benötigte Solarleistung</div>
            <div className="metric__value metric__value--amber">
              {totalWhDay > 0 ? fmt(neededWp, 0) + ' Wp' : '—'}
            </div>
          </div>

          <div className="metric">
            <div className="metric__label">Empfohlene Panelanzahl</div>
            <div className="metric__value metric__value--teal">
              {totalWhDay > 0 ? `${panelCount} × ${panelWp} Wp` : '—'}
            </div>
            {totalWhDay > 0 && (
              <div className="metric__sub">
                Tagesertrag: ca. {fmtWh(actualYield)} (Bedarf: {fmtWh(totalWhDay)})
              </div>
            )}
          </div>

          <div className="hint">
            PSH (Peak Sun Hours) = tägliche Sonnenstunden mit voller Bestrahlungsstärke (1000 W/m²).
            Der Systemwirkungsgrad berücksichtigt Lade&shy;regler, Kabel&shy;verluste und
            Verschmutzung der Panels.
          </div>
        </div>
      </div>
    </div>
  )
}
