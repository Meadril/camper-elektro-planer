import { useState } from 'react'
import type { Consumer, SystemVoltage } from '../../types'
import { fmt, fmtWh } from '../../utils/format'

interface Props {
  consumers: Consumer[]
  onChange: (consumers: Consumer[]) => void
}

const VOLTAGES: { value: SystemVoltage; label: string }[] = [
  { value: 12,  label: '12 V DC' },
  { value: 24,  label: '24 V DC' },
  { value: 230, label: '230 V AC' },
]

let _uid = 100
const uid = () => ++_uid

interface FormState {
  name: string
  voltage: SystemVoltage
  watts: string
  hours: string
}

const EMPTY_FORM: FormState = { name: '', voltage: 12, watts: '', hours: '' }

export default function VerbraucherTab({ consumers, onChange }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const totalWh = consumers.reduce((s, c) => s + c.watts * c.hours, 0)

  function add() {
    const watts = parseFloat(form.watts)
    const hours = parseFloat(form.hours)
    if (!form.name.trim() || !watts || !hours) return
    onChange([...consumers, { id: uid(), name: form.name.trim(), voltage: form.voltage, watts, hours }])
    setForm(EMPTY_FORM)
  }

  function remove(id: number) {
    onChange(consumers.filter((c) => c.id !== id))
  }

  const preview =
    form.watts && form.hours
      ? parseFloat(form.watts) * parseFloat(form.hours)
      : null

  return (
    <div>
      {/* Eingabeformular */}
      <div className="card mb-16">
        <div className="section-title">Verbraucher hinzufügen</div>
        <div className="grid-3 mb-12">
          <div className="form-group">
            <label htmlFor="nc-name">Bezeichnung</label>
            <input
              id="nc-name"
              placeholder="z. B. Kühlschrank"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
          </div>
          <div className="form-group">
            <label htmlFor="nc-voltage">Spannung</label>
            <select
              id="nc-voltage"
              value={form.voltage}
              onChange={(e) => setForm((p) => ({ ...p, voltage: Number(e.target.value) as SystemVoltage }))}
            >
              {VOLTAGES.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="nc-watts">Leistung (W)</label>
            <input
              id="nc-watts"
              type="number"
              placeholder="50"
              min="0"
              step="0.1"
              value={form.watts}
              onChange={(e) => setForm((p) => ({ ...p, watts: e.target.value }))}
            />
          </div>
        </div>
        <div className="row">
          <div className="form-group" style={{ flex: 1 }}>
            <label htmlFor="nc-hours">Nutzung (Std/Tag)</label>
            <input
              id="nc-hours"
              type="number"
              placeholder="24"
              min="0"
              max="24"
              step="0.5"
              value={form.hours}
              onChange={(e) => setForm((p) => ({ ...p, hours: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
          </div>
          {preview !== null && (
            <div style={{ paddingBottom: 2, color: 'var(--amber-600)', fontSize: 13, fontWeight: 600 }}>
              → {fmt(preview, 0)} Wh/Tag
            </div>
          )}
          <button className="btn btn--primary" onClick={add}>
            + Hinzufügen
          </button>
        </div>
      </div>

      {/* Tabelle */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {consumers.length === 0 ? (
          <div className="empty-state">Noch keine Verbraucher — füge deinen ersten hinzu.</div>
        ) : (
          <table className="vtable">
            <thead>
              <tr>
                <th>Gerät</th>
                <th>Spannung</th>
                <th>Leistung</th>
                <th>Std/Tag</th>
                <th>Wh/Tag</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {consumers.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="mono">{c.voltage} V</td>
                  <td className="mono">{c.watts} W</td>
                  <td className="mono">{c.hours} h</td>
                  <td className="mono amber">{fmt(c.watts * c.hours, 0)} Wh</td>
                  <td>
                    <button className="btn btn--danger" onClick={() => remove(c.id)} aria-label="Entfernen">
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {consumers.length} Verbraucher gesamt
                </td>
                <td className="mono" style={{ color: 'var(--amber-600)', fontSize: 16 }}>
                  {fmtWh(totalWh)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  )
}
