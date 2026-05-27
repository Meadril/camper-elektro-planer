import type { Tab } from '../types'

const TABS: { key: Tab; label: string }[] = [
  { key: 'verbraucher', label: '🔌 Verbraucher' },
  { key: 'batterie',    label: '🔋 Batterie'    },
  { key: 'leitungen',   label: '⚡ Leitungen'   },
  { key: 'solar',       label: '☀️ Solar'        },
  { key: 'uebersicht',  label: '📊 Übersicht'   },
]

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
}

export default function TabBar({ active, onChange }: Props) {
  return (
    <nav className="tab-bar" aria-label="Planungsbereiche">
      {TABS.map(({ key, label }) => (
        <button
          key={key}
          className={`tab-bar__btn${active === key ? ' active' : ''}`}
          onClick={() => onChange(key)}
          aria-current={active === key ? 'page' : undefined}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}
