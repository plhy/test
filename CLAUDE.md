# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Webová aplikace pro simulaci a predikci chování kotle na tuhá paliva s akumulační nádrží. Uživatel zadává reálná data ze svého domu (ručně nebo importem CSV/JSON) a aplikace předpovídá chování kotle.

## Struktura projektu

```
Test/
├── backend/           # Node.js + Express server (fyzikální výpočty)
│   ├── src/
│   │   ├── index.js           # Express server, port 3000
│   │   ├── state.js           # Centrální stav simulace (in-memory)
│   │   ├── routes/            # REST API endpointy
│   │   └── simulation/
│   │       └── engine.js      # Fyzikální model kotle a nádrže
│   └── tests/
│       └── engine.test.js     # Jest testy simulačního enginu
└── frontend/          # React + Vite, port 5173
    └── src/
        ├── api/client.js      # Axios wrapper pro backend API
        ├── components/
        │   └── Navigation.jsx
        └── pages/
            ├── Dashboard.jsx  # Ruční zadávání dat + import souborů
            ├── Nastaveni.jsx  # Parametry kotle, nádrže, místností
            ├── Predikce.jsx   # Výpočet a zobrazení predikce
            └── Grafy.jsx      # Recharts grafy teplotní historie
```

## Spuštění

### Backend
```bash
cd backend
npm install
npm start          # produkce (node src/index.js)
npm run dev        # vývoj (node --watch)
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # produkční build do dist/
```

### Testy (backend)
```bash
cd backend
npx jest                          # všechny testy
npx jest tests/engine.test.js     # konkrétní soubor
```

## API Endpointy

| Metoda | Endpoint | Popis |
|--------|----------|-------|
| GET | `/api/status` | Aktuální stav (tankTemp + settings) |
| GET/POST | `/api/settings` | Nastavení kotle, nádrže, místností |
| GET/POST | `/api/predict` | Výpočet predikce |
| POST | `/api/import` | Upload CSV nebo JSON souboru |
| GET/POST | `/api/history` | Historie teplot pro grafy |

## Fyzikální model

Simulační engine (`backend/src/simulation/engine.js`) počítá:
- **Energie v nádrži**: `Q = m * c * ΔT` (c = 4186 J/kg°C)
- **Čas ohřevu nádrže**: `t = (m * c * ΔT) / (P_kotel * 1000)`
- **Tepelné ztráty místnosti**: zjednodušený U-faktor model (0.5 W/m²°C)
- **Čas vytopení místnosti**: energie potřebná / efektivní výkon radiátoru

Stav simulace je **in-memory** v `backend/src/state.js` — resetuje se při restartu serveru.

## Import dat

- **CSV formát**: `timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp`
- **JSON formát**: pole objektů se stejnými klíči (camelCase i snake_case)
- Dočasné soubory se ukládají do `backend/uploads/` a ihned mažou po zpracování

## Klíčové závislosti

**Backend:** express, cors, multer, csv-parse, jest
**Frontend:** react-router-dom, recharts, axios
