import { useState } from 'react'
import type { Cable, MaxDropPct, SystemVoltage } from '../../types'
import { calcCable } from '../../utils/calculations'
import { fmt } from '../../utils/format'

interface Props {
  cables: Cable[]
  onChange: (cables: Cable[]) => void
}

interface FormState {
  name: string
  useWatts: boolean
  systemV: SystemVoltage
  watts: string
  ampere: string
  length: string
  dropPct: MaxDropPct
}

const EMPTY_FORM: FormState = {
  name: '',
  useWatts: true,
  systemV: 12,
  watts: '',
  ampere: '',
  length: '',
  dropPct: 3,
}

let _uid = 200
const uid = () => ++_uid

export default function LeitungenTab({ cables, onChange }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((p) => ({ ...p, [key]: value }))
  }

  function add() {
    const length = parseFloat(form.length)
    if (!length) return
    if (form.useWatts && !parseFloat(form.watts)) return
    if (!form.useWatts && !parseFloat(form.ampere)) return

    const cable: Cable = {
      id: uid(),
      name: form.name.trim() || 'Leitung',
      useWatts: form.useWatts,
      systemV: form.systemV,
      watts: parseFloat(form.watts) || 0,
      ampere: parseFloat(form.ampere) || 0,
      length,
      dropPct: form.dropPct,
    }
    onChange([...cables, cable])
    setForm(EMPTY_FORM)
  }

  function remove(id: number) {
    onChange(cables.filter((c) => c.id !== id))
  }

  return (
    <div>
      {/* Eingabeformular */}
      <div className="card mb-16">
        <div className="section-title">Neue Leitungsberechnung</div>
        <div className="grid-3 mb-12">
          <div className="form-group">
            <label htmlFor="nc2-name">Bezeichnung</label>
            <input
              id="nc2-name"
              placeholder="z. B. Kühlschrank"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="nc2-mode">Eingabe als</label>
            <select
              id="nc2-mode"
              value={form.useWatts ? 'w' : 'a'}
              onChange={(e) => set('useWatts', e.target.value === 'w')}
            >
              <option value="w">Leistung (W)</option>
              <option value="a">Strom (A)</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="nc2-voltage">Systemspannung</label>
            <select
              id="nc2-voltage"
              value={form.systemV}
              onChange={(e) => set('systemV', Number(e.target.value) as SystemVoltage)}
            >
              <option value={12}>12 V DC</option>
              <option value={24}>24 V DC</option>
              <option value={230}>230 V AC</option>
            </select>
          </div>
        </div>

        <div className="grid-3 mb-12">
          {form.useWatts ? (
            <div className="form-group">
              <label htmlFor="nc2-watts">Leistung (W)</label>
              <input
                id="nc2-watts"
                type="number"
                placeholder="50"
                min="0"
                step="0.1"
                value={form.watts}
                onChange={(e) => set('watts', e.target.value)}
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="nc2-ampere">Strom (A)</label>
              <input
                id="nc2-ampere"
                type="number"
                placeholder="5"
                min="0"
                step="0.1"
                value={form.ampere}
                onChange={(e) => set('ampere', e.target.value)}
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="nc2-length">Leitungslänge (m, einfach)</label>
            <input
              id="nc2-length"
              type="number"
              placeholder="3"
              min="0.1"
              step="0.1"
              value={form.length}
              onChange={(e) => set('length', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="nc2-drop">Max. Spannungsfall</label>
            <select
              id="nc2-drop"
              value={form.dropPct}
              onChange={(e) => set('dropPct', Number(e.target.value) as MaxDropPct)}
            >
              <option value={1}>1 % – Präzision</option>
              <option value={3}>3 % – Standard (DIN VDE)</option>
              <option value={5}>5 % – tolerant</option>
            </select>
          </div>
        </div>

        <button className="btn btn--primary" onClick={add}>
          + Berechnen & hinzufügen
        </button>
      </div>

      {/* Ergebniskarten */}
      {cables.length === 0 && (
        <div className="card">
          <div className="empty-state">
            Noch keine Leitungsberechnungen — füge deine erste Leitung hinzu.
          </div>
        </div>
      )}

      {cables.map((cable) => {
        const r = calcCable(cable)
        const dropOk = r.dropPct !== null && r.dropPct <= cable.dropPct

        return (
          <div key={cable.id} className="cable-card">
            <div className="cable-card__header">
              <div className="cable-card__title">{cable.name}</div>
              <button className="btn btn--danger" onClick={() => remove(cable.id)}>
                🗑 Entfernen
              </button>
            </div>

            <div className="cable-result">
              <div className="cable-result__item">
                <div className="cable-result__label">Strom</div>
                <div className="cable-result__value">{fmt(r.currentA, 1)} A</div>
              </div>
              <div className="cable-result__item">
                <div className="cable-result__label">Min. Querschnitt</div>
                <div className="cable-result__value" style={{ color: 'var(--text-secondary)' }}>
                  {fmt(r.minSectionMm2, 2)} mm²
                </div>
              </div>
              <div className="cable-result__item cable-result__item--ok">
                <div className="cable-result__label">Empf. Querschnitt</div>
                <div className="cable-result__value">
                  {r.recSectionMm2 !== null ? `${r.recSectionMm2} mm²` : '—'}
                </div>
              </div>
              <div className="cable-result__item">
                <div className="cable-result__label">Sicherung</div>
                <div className="cable-result__value" style={{ color: 'var(--amber-600)' }}>
                  {r.fuseA} A
                </div>
              </div>
            </div>

            {r.dropPct !== null && (
              <div className={dropOk ? 'drop-ok' : 'drop-warn'}>
                {dropOk ? '✓' : '✗'} Spannungsfall:{' '}
                {fmt(r.dropV!, 3)} V ({fmt(r.dropPct, 2)} %)
                {dropOk
                  ? ' — innerhalb der Toleranz'
                  : ` — Grenzwert von ${cable.dropPct} % überschritten`}
              </div>
            )}

            <div className="cable-card__meta">
              {cable.systemV} V · {cable.length} m · max. {cable.dropPct} % Spannungsfall ·{' '}
              {cable.useWatts ? `${cable.watts} W` : `${cable.ampere} A`} · Kupfer
            </div>
          </div>
        )
      })}
    </div>
  )
}
