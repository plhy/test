# Architektura projektu

## Přehled

```
┌─────────────────────────────┐       HTTP (REST)      ┌──────────────────────────────┐
│  Frontend — React + Vite    │ ─────────────────────► │  Backend — Node.js + Express │
│  http://localhost:5173      │ ◄───────────────────── │  http://localhost:3000       │
└─────────────────────────────┘                        └──────────────────────────────┘
```

Oba projekty jsou v jednom repozitáři ve složkách `frontend/` a `backend/`.
Stav simulace je **in-memory** — resetuje se při restartu serveru.

---

## Backend

```
backend/
├── src/
│   ├── index.js              # Express server (port 3000), CORS, routing
│   ├── state.js              # Centrální stav (in-memory, singleton)
│   ├── routes/
│   │   ├── status.js         # GET /api/status
│   │   ├── settings.js       # GET|POST /api/settings
│   │   ├── predict.js        # GET|POST /api/predict
│   │   ├── history.js        # GET|POST /api/history
│   │   └── import.js         # POST /api/import (multipart)
│   └── simulation/
│       └── engine.js         # Fyzikální model — výpočty energie a času
└── tests/
    └── engine.test.js        # Jest unit testy simulačního enginu
```

### Datový tok

```
HTTP request
    │
    ▼
index.js (Express)
    │
    ▼
routes/*.js  ──reads/writes──►  state.js (singleton objekt)
    │
    ▼  (pouze /predict a /import)
simulation/engine.js  (čisté funkce, bez side effects)
    │
    ▼
HTTP response (JSON)
```

### Stav aplikace (`state.js`)

Singleton objekt sdílený všemi routes:

```
state
├── tankTemp: number          # Aktuální teplota nádrže (°C)
├── settings
│   ├── tankVolume: number    # Objem nádrže (litry)
│   ├── boilerPower: number   # Výkon kotle (kW)
│   ├── outdoorTemp: number   # Venkovní teplota (°C)
│   └── rooms: Room[]         # 2 místnosti s parametry
└── history: Record[]         # Teplotní záznamy pro grafy
```

### Fyzikální model (`engine.js`)

Exportuje čisté funkce:

| Funkce | Vstup | Výstup |
|--------|-------|--------|
| `calculateHeatEnergy(vol, temp, refTemp)` | litry, °C, °C | kWh |
| `calculateTimeToHeat(vol, from, to, power)` | litry, °C, °C, kW | minuty |
| `calculateHeatLoss(area, indoor, outdoor)` | m², °C, °C | W |
| `calculateRoomHeatTime(area, cur, target, radW, outdoor)` | m², °C, °C, W, °C | minuty |
| `predict(state)` | stav simulace | predikce objekt |

Fyzikální konstanty:
- Měrné teplo vody: `c = 4186 J/(kg·°C)`
- Hustota vody: `ρ = 1 kg/litr`
- U-faktor stěn: `0.5 W/(m²·°C)` (zjednodušený model)
- Výška stropu: `2.5 m`
- Faktor nábytku: `3×` tepelná kapacita vzduchu

---

## Frontend

```
frontend/src/
├── main.jsx                  # React entry point
├── App.jsx                   # BrowserRouter + Routes
├── App.css                   # Globální styly (dark theme)
├── api/
│   └── client.js             # Axios wrapper — všechna API volání
├── components/
│   └── Navigation.jsx        # Top nav (NavLink)
└── pages/
    ├── Dashboard.jsx         # Status bar + ruční zadání teplot + import CSV/JSON
    ├── Dashboard.css
    ├── Nastaveni.jsx         # Formulář kotle/nádrže + dynamická správa místností
    ├── Nastaveni.css
    ├── Predikce.jsx          # Tlačítko výpočtu, stat-cards, tabulka místností
    ├── Predikce.css
    ├── Grafy.jsx             # 🔲 Placeholder — Recharts grafy teplotní historie
    └── Grafy.css             # (zatím neimplementováno)
```

### Popis stránek

**Dashboard (`/`)**
- Načítá `/api/status` při mountu a zobrazuje aktuální teplotu nádrže + místností ve status baru
- Formulář pro ruční zadání `tankTemp` a `currentTemp` každé místnosti → POST `/api/settings`
- Upload formulář (CSV nebo JSON) → POST `/api/import` přes `multipart/form-data`

**Nastavení (`/nastaveni`)**
- Načítá `/api/settings` při mountu
- Formulář pro parametry kotle: `boilerPower`, `tankVolume`, `outdoorTemp`
- Dynamická správa místností: přidání/odebrání, editace všech polí (`name`, `area`, `radiatorPower`, `targetTemp`, `currentTemp`)
- Uložení přes POST `/api/settings`

**Predikce (`/predikce`)**
- Tlačítko "Spočítat predikci" → POST `/api/predict`
- Zobrazení 4 stat-karet: teplota nádrže, energie v nádrži, čas ohřevu na 80 °C, energie po vytopení
- Tabulka místností: čas vytopení (formátován h/min) a potřebná energie (kWh)
- Barevné indikátory: zelená = nádrž dostačuje, červená = nedostatek energie

### Routing

| URL | Komponenta | Popis |
|-----|-----------|-------|
| `/` | Dashboard | Stav simulace, import dat |
| `/nastaveni` | Nastaveni | Parametry kotle, nádrže, místností |
| `/predikce` | Predikce | Výsledky predikce |
| `/grafy` | Grafy | Teplotní grafy v čase |

### API klient (`api/client.js`)

Axios instance s `baseURL: http://localhost:3000/api`.

| Funkce | Volání |
|--------|--------|
| `getStatus()` | GET /status |
| `getSettings()` | GET /settings |
| `postSettings(data)` | POST /settings |
| `getPredict()` | GET /predict |
| `postPredict()` | POST /predict |
| `getHistory()` | GET /history |
| `postHistory(data)` | POST /history |
| `importFile(formData)` | POST /import (multipart) |

---

## Vývojové příkazy

```bash
# Backend
cd backend && npm start          # produkce
cd backend && npm run dev        # watch mode
cd backend && npx jest           # testy

# Frontend
cd frontend && npm run dev       # http://localhost:5173
cd frontend && npm run build     # produkční build
```

---

## Stav implementace

| Část | Stav |
|------|------|
| Backend — server + state | ✅ Hotovo |
| Backend — /api/status | ✅ Hotovo |
| Backend — /api/settings | ✅ Hotovo |
| Backend — simulační engine (engine.js) | ✅ Hotovo |
| Backend — Jest testy (3/3 zelené) | ✅ Hotovo |
| Backend — /api/predict | ✅ Hotovo |
| Backend — /api/history | ✅ Hotovo |
| Backend — /api/import (CSV + JSON) | ✅ Hotovo |
| Frontend — routing + navigace | ✅ Hotovo |
| Frontend — api/client.js | ✅ Hotovo |
| Frontend — Dashboard | ✅ Hotovo |
| Frontend — Nastavení | ✅ Hotovo |
| Frontend — Predikce | ✅ Hotovo |
| Frontend — Grafy | 🔲 Placeholder |
