# Boiler Simulation — Design Doc
**Datum:** 2026-03-03
**Typ kotle:** Kotel na tuhá paliva
**Stack:** React + Vite (frontend) / Node.js + Express (backend)

---

## 1. Cíl aplikace

Uživatel postupně zadává reálná data ze svého domu (ručně nebo importem CSV/JSON).
Aplikace na základě fyzikálního modelu předpovídá chování kotle a akumulační nádrže.

---

## 2. Architektura

```
projekt/
├── frontend/          # React aplikace
│   ├── public/
│   └── src/
│       ├── pages/         # Dashboard, Nastaveni, Predikce, Grafy
│       ├── components/    # Znovupoužitelné UI komponenty
│       ├── api/           # Axios volání na backend
│       └── main.jsx
├── backend/           # Node.js + Express server
│   └── src/
│       ├── routes/        # API endpointy
│       ├── simulation/    # Fyzikální výpočty
│       └── index.js
├── docs/
│   └── plans/
└── README.md
```

Frontend běží na `http://localhost:5173`
Backend běží na `http://localhost:3000`

---

## 3. Stránky (Frontend)

### Dashboard
- Aktuální stav: teplota v nádrži, stav kotle, teploty místností
- Tlačítko pro import CSV/JSON dat
- Živé hodnoty (po zadání dat)

### Nastavení
- Parametry akumulační nádrže: objem (litry)
- Parametry kotle: výkon (kW)
- Místnost 1: název, m², výkon radiátoru (W), cílová teplota (°C)
- Místnost 2: název, m², výkon radiátoru (W), cílová teplota (°C)
- Venkovní teplota (°C)

### Predikce
- Vstup: aktuální teplota nádrže, nastavený výkon kotle
- Výstup:
  - Jak dlouho bude kotel topit (hodiny/minuty)
  - Za jak dlouho se natopí Místnost 1 a Místnost 2
  - Kolik energie/tepla zbyde v nádrži po vytopení

### Grafy
- Teplotní křivka akumulační nádrže v čase
- Teplotní křivky obou místností v čase
- Interaktivní (zoom, hover)

---

## 4. API Endpointy (Backend)

| Metoda | Endpoint            | Popis                              |
|--------|---------------------|------------------------------------|
| GET    | /api/status         | Aktuální stav simulace             |
| POST   | /api/settings       | Uložení nastavení kotle/místností  |
| POST   | /api/predict        | Výpočet predikce                   |
| POST   | /api/import         | Import CSV/JSON souboru            |
| GET    | /api/history        | Historie hodnot pro grafy          |

---

## 5. Fyzikální model

### Akumulační nádrž
- Energie v nádrži: `Q = m * c * ΔT` (m = hmotnost vody, c = 4186 J/kg°C)
- Ohřev kotlem: `ΔT = (P_kotel * t) / (m * c)`

### Tepelné ztráty místnosti
- Ztráta tepla: `Q_loss = U * A * ΔT_venku` (zjednodušený model)
- Čas na vytopení: `t = (Q_potřeba) / (P_radiátor - Q_loss)`

### Predikce
1. Kotel ohřívá nádrž s výkonem P kW
2. Nádrž distribuuje teplo do radiátorů
3. Každý radiátor ohřívá místnost minus tepelné ztráty
4. Výpočet kdy místnost dosáhne cílové teploty
5. Výpočet zbývající energie v nádrži

---

## 6. Import dat

- **CSV formát:** `timestamp,tank_temp,room1_temp,room2_temp,outdoor_temp`
- **JSON formát:** pole objektů se stejnými klíči
- Backend zparsuje soubor a uloží hodnoty do stavu simulace

---

## 7. Tech Stack

| Část       | Technologie                    |
|------------|-------------------------------|
| Frontend   | React 18, Vite, React Router  |
| Grafy      | Recharts                      |
| HTTP klient| Axios                         |
| Backend    | Node.js, Express              |
| Upload     | Multer                        |
| CSV parse  | csv-parse                     |
| CORS       | cors middleware               |

---

## 8. GitHub struktura

- Jeden repozitář: `boiler-simulation`
- Větve: `main` (produkce), `dev` (vývoj)
- `.gitignore`: `node_modules/`, `.env`, `dist/`
- README s popisem jak spustit frontend a backend
