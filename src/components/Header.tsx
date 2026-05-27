interface Props {
  totalWhDay: number
}

export default function Header({ totalWhDay: _ }: Props) {
  return (
    <header className="app-header">
      <div className="app-header__logo">
        <div className="app-header__logo-icon" aria-hidden>⚡</div>
        <div>
          <div>Camper Elektro Planer</div>
          <div className="app-header__subtitle">12 V / 24 V / 230 V Systemrechner</div>
        </div>
      </div>
    </header>
  )
}
