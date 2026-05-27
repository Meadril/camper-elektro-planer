# ⚡ Camper Elektro Planer

Browserbasiertes Planungstool für 12 V / 24 V / 230 V Elektroinstallationen in Campervans und Wohnmobilen. Keine Installation, keine Registrierung — läuft vollständig im Browser.

## Was das Tool berechnet

**Verbraucher**
Geräte mit Spannung, Wattage und täglicher Nutzungsdauer erfassen. Automatische Summierung des Tagesenergieverbrauchs.

**Batterie**
Kapazitätsbedarf in Ah auf Basis von Batterietyp (LiFePO4 / AGM / Gel), Systemspannung, Autonomietagen und Ladefaktor.

**Leitungsquerschnitt & Sicherung**
Berechnung des Mindestquerschnitts nach:

```
A = (2 × L × I) / (γ × ΔU)
```

Ausgabe: nächster Normquerschnitt (DIN VDE 0298-4), tatsächlicher Spannungsfall, Sicherungsgröße mit 10 % Reserve.

**Solar**
Benötigte Panelleistung (Wp) und Panelanzahl auf Basis von Peak Sun Hours und Systemwirkungsgrad. PSH-Referenzwerte für D / A / CH / Südeuropa hinterlegt.

**Übersicht**
Zusammenfassung aller Kennzahlen und Verbrauchsaufteilung.

## Stack

- React 18 + TypeScript 5
- Vite 5
- Kein UI-Framework — plain CSS mit Custom Properties, automatischer Dark Mode via `prefers-color-scheme`

## Lokale Entwicklung

```bash
git clone https://github.com/<dein-nutzername>/camper-elektro-planer.git
cd camper-elektro-planer
npm install
npm run dev
```

## Deployment

Das Repo enthält einen GitHub Actions Workflow, der bei jedem Push auf `main` automatisch baut und auf GitHub Pages deployt.

**Einmalige Einrichtung in den Repo-Einstellungen:**
1. *Settings → Pages → Source* auf **GitHub Actions** stellen
2. Beim nächsten Push auf `main` startet der Workflow automatisch

Die App ist dann unter `https://<nutzername>.github.io/camper-elektro-planer/` erreichbar.

## Berechnungsgrundlagen

**Kupferleitfähigkeit:** γ = 56 m/(Ω·mm²)

**Normquerschnitte nach DIN VDE 0298-4:**
0,5 / 0,75 / 1,0 / 1,5 / 2,5 / 4 / 6 / 10 / 16 / 25 / 35 / 50 mm²

**Entladetiefe (DoD):**

| Typ | DoD |
|---|---|
| LiFePO4 | 80 % |
| AGM | 50 % |
| Gel | 50 % |

**PSH-Referenzwerte:**

| Region | PSH h/Tag |
|---|---|
| Deutschland Nord | 3,0 |
| Deutschland Süd | 3,8 |
| Österreich / Schweiz | 3,5 |
| Italien / Südfrankreich | 4,5 |
| Spanien / Portugal | 5,0 |

## Lizenz

MIT
