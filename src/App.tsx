import { useState } from 'react'
import type { AppState, Tab } from './types'
import { fmtWh } from './utils/format'
import Header from './components/Header'
import TabBar from './components/TabBar'
import VerbraucherTab from './components/tabs/VerbraucherTab'
import BatterieTab from './components/tabs/BatterieTab'
import LeitungenTab from './components/tabs/LeitungenTab'
import SolarTab from './components/tabs/SolarTab'
import UebersichtTab from './components/tabs/UebersichtTab'

const INITIAL_STATE: AppState = {
  consumers: [
    { id: 1, name: 'Kühlschrank (12 V)', voltage: 12, watts: 50, hours: 24 },
    { id: 2, name: 'LED-Beleuchtung',    voltage: 12, watts: 20, hours: 6  },
    { id: 3, name: 'Ladegerät USB',      voltage: 12, watts: 30, hours: 4  },
  ],
  cables: [],
  batterie: {
    type: 'lifepo4',
    systemVoltage: 12,
    autonomyDays: 2,
    chargeEfficiency: 0.85,
  },
  solar: {
    regionPsh: 3.8,
    customPsh: '',
    systemEfficiency: 0.75,
    panelWp: 200,
  },
}

export default function App() {
  const [tab, setTab] = useState<Tab>('verbraucher')
  const [state, setState] = useState<AppState>(INITIAL_STATE)

  const totalWhDay = state.consumers.reduce((sum, c) => sum + c.watts * c.hours, 0)

  function update<K extends keyof AppState>(key: K, value: AppState[K]) {
    setState((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="app">
      <Header totalWhDay={totalWhDay} />

      <div
        style={{
          background: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          height: 48,
          position: 'sticky',
          top: 60,
          zIndex: 9,
        }}
      >
        <TabBar active={tab} onChange={setTab} />
        <div
          className="metric__value--amber"
          style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
        >
          {fmtWh(totalWhDay)} / Tag
        </div>
      </div>

      <main className="main">
        {tab === 'verbraucher' && (
          <VerbraucherTab
            consumers={state.consumers}
            onChange={(consumers) => update('consumers', consumers)}
          />
        )}
        {tab === 'batterie' && (
          <BatterieTab
            settings={state.batterie}
            totalWhDay={totalWhDay}
            onChange={(batterie) => update('batterie', batterie)}
          />
        )}
        {tab === 'leitungen' && (
          <LeitungenTab
            cables={state.cables}
            onChange={(cables) => update('cables', cables)}
          />
        )}
        {tab === 'solar' && (
          <SolarTab
            settings={state.solar}
            totalWhDay={totalWhDay}
            onChange={(solar) => update('solar', solar)}
          />
        )}
        {tab === 'uebersicht' && (
          <UebersichtTab
            consumers={state.consumers}
            batterie={state.batterie}
            solar={state.solar}
            cables={state.cables}
            totalWhDay={totalWhDay}
          />
        )}
      </main>
    </div>
  )
}
