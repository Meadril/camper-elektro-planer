import type { BatterieSettings, Cable, Consumer, SolarSettings } from '../../types'
import { BATTERY_CONFIG, PSH_PRESETS, calcRequiredBatteryAh, calcRequiredSolarWp } from '../../utils/calculations'
import { fmt, fmtAh, fmtWh } from '../../utils/format'

interface Props {
  consumers: Consumer[]
  batterie: BatterieSettings
  solar: SolarSettings
  cables: Cable[]
  totalWhDay: number
}

export default function UebersichtTab({ consumers, batterie, solar, cables, totalWhDay }: Props) {
  const battCfg = BATTERY_CONFIG[batterie.type]
  const ah = totalWhDay > 0
    ? calcRequiredBatteryAh(totalWhDay, batterie.autonomyDays, batterie.systemVoltage, battCfg.dod, batterie.chargeEfficiency)
    : null

  const psh = solar.customPsh ? parseFloat(solar.customPsh.replace(',', '.')) : solar.regionPsh
  const neededWp = totalWhDay > 0 ? calcRequiredSolarWp(totalWhDay, psh, solar.systemEfficiency) : 0
  const panelCount = solar.panelWp > 0 ? Math.ceil(neededWp / solar.panelWp) : 0
  const regionLabel = PSH_PRESETS.find((p) => p.psh === solar.regionPsh)?.label ?? 'Benutzerdefiniert'

  return (
    <div>
      {/* Kennzahlen */}
      <div className="grid-2 mb-16">
        <div className="metric">
          <div className="metric__label">Tagesverbrauch</div>
          <div className="metric__value">{fmtWh(totalWhDay)}</div>
          <div className="metric__sub">{consumers.length} Verbraucher</div>
        </div>
        <div className="metric">
          <div className="metric__label">Batteriekapazität</div>
          <div className="metric__value metric__value--amber">{ah !== null ? fmtAh(ah) : '—'}</div>
          <div className="metric__sub">
            {battCfg.label} · {batterie.autonomyDays} {batterie.autonomyDays === 1 ? 'Tag' : 'Tage'} Autonomie
          </div>
        </div>
        <div className="metric">
          <div className="metric__label">Solarleistung</div>
          <div className="metric__value metric__value--teal">
            {totalWhDay > 0 ? fmt(neededWp, 0) + ' Wp' : '—'}
          </div>
          <div className="metric__sub">
            {panelCount > 0 ? `${panelCount} × ${solar.panelWp} Wp · ${regionLabel}` : ''}
          </div>
        </div>
        <div className="metric">
          <div className="metric__label">Leitungsberechnungen</div>
          <div className="metric__value">{cables.length}</div>
          <div className="metric__sub">Querschnitte berechnet</div>
        </div>
      </div>

      {/* Verbrauchsaufteilung */}
      <div className="card">
        <div className="section-title">Verbrauchsaufteilung</div>

        {consumers.length === 0 ? (
          <div className="empty-state">Noch keine Verbraucher erfasst.</div>
        ) : (
          <div>
            {consumers.map((c) => {
              const wh = c.watts * c.hours
              const pct = totalWhDay > 0 ? (wh / totalWhDay) * 100 : 0
              return (
                <div key={c.id} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span>{c.name}</span>
                    <span style={{ color: 'var(--amber-600)', fontWeight: 600 }}>
                      {fmt(wh, 0)} Wh ({fmt(pct, 0)} %)
                    </span>
                  </div>
                  <div className="bar-wrap">
                    <div className="bar" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Systemzusammenfassung */}
      {totalWhDay > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="section-title">Systemzusammenfassung</div>
          <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
            <tbody>
              {[
                ['Tagesverbrauch', fmtWh(totalWhDay)],
                ['Systemspannung', `${batterie.systemVoltage} V DC`],
                ['Batterietyp', battCfg.label],
                ['Batteriekapazität', ah !== null ? fmtAh(ah) : '—'],
                ['Autonomie', `${batterie.autonomyDays} ${batterie.autonomyDays === 1 ? 'Tag' : 'Tage'}`],
                ['Solarleistung (benötigt)', fmt(neededWp, 0) + ' Wp'],
                ['Solarpanel-Konfiguration', `${panelCount} × ${solar.panelWp} Wp`],
                ['Region / PSH', `${regionLabel} (${fmt(psh, 1)} h/Tag)`],
                ['Leitungen berechnet', String(cables.length)],
              ].map(([label, value]) => (
                <tr key={label} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '8px 4px', color: 'var(--text-secondary)' }}>{label}</td>
                  <td style={{ padding: '8px 4px', textAlign: 'right', fontWeight: 500 }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
