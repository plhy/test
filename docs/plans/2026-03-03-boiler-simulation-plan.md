# Boiler Simulation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Vybudovat webovou aplikaci pro simulaci a predikci chování kotle na tuhá paliva s akumulační nádrží a dvěma místnostmi.

**Architecture:** Frontend (React + Vite) komunikuje s backendem (Node.js + Express) přes REST API. Backend obsahuje fyzikální simulační model. Oba projekty žijí v jednom GitHub repozitáři ve složkách `frontend/` a `backend/`.

**Tech Stack:** React 18, Vite, React Router, Recharts, Axios, Node.js, Express, Multer, csv-parse, Jest

---

## Task 1: Inicializace projektu a GitHub repozitáře

**Files:**
- Create: `README.md`
- Create: `.gitignore`
- Create: `backend/package.json`
- Create: `frontend/` (přes Vite)

**Step 1: Inicializuj git repozitář lokálně**

```bash
cd /Users/plhy/Documents/Cursor/Test
git init
```

Expected: `Initialized empty Git repository in .../Test/.git/`

**Step 2: Vytvoř .gitignore**

Vytvoř soubor `.gitignore` v root složce s obsahem:

```
node_modules/
dist/
.env
.DS_Store
*.log
```

**Step 3: Vytvoř README.md**

Vytvoř soubor `README.md` v root složce:

```markdown
# Boiler Simulation

Simulace a predikce chování kotle na tuhá paliva s akumulační nádrží.

## Spuštění

### Backend
```bash
cd backend
npm install
npm start
```
Backend běží na http://localhost:3000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend běží na http://localhost:5173
```

**Step 4: Vytvoř backend složku a inicializuj Node projekt**

```bash
mkdir -p backend/src/routes
mkdir -p backend/src/simulation
cd backend
npm init -y
```

Expected: vytvoří se `backend/package.json`

**Step 5: Nainstaluj backend závislosti**

```bash
cd /Users/plhy/Documents/Cursor/Test/backend
npm install express cors multer csv-parse
npm install --save-dev jest
```

**Step 6: Vytvoř frontend pomocí Vite**

```bash
cd /Users/plhy/Documents/Cursor/Test
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install react-router-dom recharts axios
```

**Step 7: První commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add .
git commit -m "feat: inicializace projektu - backend a frontend struktura"
```

**Step 8: Vytvoř GitHub repozitář a propoj**

1. Jdi na https://github.com/new
2. Název: `boiler-simulation`
3. Popis: `Simulace kotle na tuhá paliva s akumulační nádrží`
4. Nastav na **Public** nebo **Private** dle preference
5. **Neklikej** na "Initialize repository" (máš už lokální git)
6. Klikni "Create repository"
7. GitHub ti ukáže příkazy — spusť:

```bash
cd /Users/plhy/Documents/Cursor/Test
git remote add origin https://github.com/TVOJE_UZIVATELSKE_JMENO/boiler-simulation.git
git branch -M main
git push -u origin main
```

Nahraď `TVOJE_UZIVATELSKE_JMENO` svým GitHub username.

Expected: Kód se nahraje na GitHub.

---

## Task 2: Backend — Express server a základní struktura

**Files:**
- Create: `backend/src/index.js`
- Create: `backend/src/routes/settings.js`
- Create: `backend/src/routes/predict.js`
- Create: `backend/src/routes/import.js`
- Create: `backend/src/routes/history.js`
- Create: `backend/src/routes/status.js`
- Create: `backend/src/state.js`

**Step 1: Vytvoř centrální stav aplikace**

Vytvoř `backend/src/state.js` — zde se ukládají všechna data simulace v paměti:

```javascript
// state.js — centrální úložiště dat simulace
// Vše je v paměti (RAM). Po restartu serveru se resetuje.

const state = {
  settings: {
    tankVolume: 500,        // objem nádrže v litrech
    boilerPower: 20,        // výkon kotle v kW
    outdoorTemp: -5,        // venkovní teplota °C
    rooms: [
      {
        id: 1,
        name: "Obývací pokoj",
        area: 25,           // m²
        radiatorPower: 1500, // W
        targetTemp: 21,     // cílová teplota °C
        currentTemp: 15     // aktuální teplota °C
      },
      {
        id: 2,
        name: "Ložnice",
        area: 15,
        radiatorPower: 1000,
        targetTemp: 20,
        currentTemp: 14
      }
    ]
  },
  tankTemp: 40,             // aktuální teplota nádrže °C
  history: []               // pole { timestamp, tankTemp, room1Temp, room2Temp }
};

module.exports = state;
```

**Step 2: Vytvoř hlavní server**

Vytvoř `backend/src/index.js`:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Import routes
app.use('/api/status', require('./routes/status'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/predict', require('./routes/predict'));
app.use('/api/import', require('./routes/import'));
app.use('/api/history', require('./routes/history'));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend běží na http://localhost:${PORT}`);
});
```

**Step 3: Přidej start script do package.json**

Uprav `backend/package.json` — přidej do sekce `"scripts"`:

```json
"scripts": {
  "start": "node src/index.js",
  "dev": "node --watch src/index.js",
  "test": "jest"
}
```

**Step 4: Otestuj že server startuje**

```bash
cd /Users/plhy/Documents/Cursor/Test/backend
npm start
```

Expected: `Backend běží na http://localhost:3000`
Zastav server: `Ctrl+C`

**Step 5: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add backend/
git commit -m "feat: backend - Express server a centrální state"
git push
```

---

## Task 3: Backend — Route /api/status a /api/settings

**Files:**
- Create: `backend/src/routes/status.js`
- Create: `backend/src/routes/settings.js`

**Step 1: Vytvoř status route**

Vytvoř `backend/src/routes/status.js`:

```javascript
const express = require('express');
const router = express.Router();
const state = require('../state');

// GET /api/status — vrátí aktuální stav simulace
router.get('/', (req, res) => {
  res.json({
    tankTemp: state.tankTemp,
    settings: state.settings
  });
});

module.exports = router;
```

**Step 2: Vytvoř settings route**

Vytvoř `backend/src/routes/settings.js`:

```javascript
const express = require('express');
const router = express.Router();
const state = require('../state');

// GET /api/settings — vrátí aktuální nastavení
router.get('/', (req, res) => {
  res.json(state.settings);
});

// POST /api/settings — uloží nové nastavení
router.post('/', (req, res) => {
  const { tankVolume, boilerPower, outdoorTemp, rooms, tankTemp } = req.body;

  if (tankVolume !== undefined) state.settings.tankVolume = tankVolume;
  if (boilerPower !== undefined) state.settings.boilerPower = boilerPower;
  if (outdoorTemp !== undefined) state.settings.outdoorTemp = outdoorTemp;
  if (rooms !== undefined) state.settings.rooms = rooms;
  if (tankTemp !== undefined) state.tankTemp = tankTemp;

  res.json({ success: true, settings: state.settings });
});

module.exports = router;
```

**Step 3: Otestuj manuálně (volitelné)**

Spusť server a v prohlížeči otevři: `http://localhost:3000/api/status`
Expected: JSON s aktuálním stavem.

**Step 4: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add backend/
git commit -m "feat: backend - routes status a settings"
git push
```

---

## Task 4: Backend — Simulační engine (fyzikální model)

**Files:**
- Create: `backend/src/simulation/engine.js`
- Create: `backend/tests/engine.test.js`

**Step 1: Vytvoř tests složku a první test**

```bash
mkdir -p /Users/plhy/Documents/Cursor/Test/backend/tests
```

Vytvoř `backend/tests/engine.test.js`:

```javascript
const engine = require('../src/simulation/engine');

describe('Simulační engine', () => {
  test('calculateHeatEnergy - správný výpočet energie v nádrži', () => {
    // 500 litrů vody, 60°C → 20°C = 40°C rozdíl
    // Q = 500kg * 4186 J/kg°C * 40°C = 83 720 000 J = 83 720 kJ ≈ 23.26 kWh
    const result = engine.calculateHeatEnergy(500, 60, 20);
    expect(result).toBeCloseTo(23.26, 1);
  });

  test('calculateTimeToHeat - čas ohřevu nádrže', () => {
    // 500L vody, z 40°C na 60°C, kotel 20kW
    // Q = 500 * 4186 * 20 = 41 860 000 J
    // t = Q / P = 41 860 000 / 20 000 = 2093 sekund ≈ 34.9 minut
    const result = engine.calculateTimeToHeat(500, 40, 60, 20);
    expect(result).toBeCloseTo(34.9, 0);
  });

  test('calculateRoomHeatTime - čas vytopení místnosti', () => {
    // Místnost 15°C → 21°C, radiátor 1500W, ztráty 200W
    const result = engine.calculateRoomHeatTime(25, 15, 21, 1500, -5);
    expect(result).toBeGreaterThan(0);
  });
});
```

**Step 2: Spusť test — musí selhat (TDD)**

```bash
cd /Users/plhy/Documents/Cursor/Test/backend
npx jest
```

Expected: FAIL — `Cannot find module '../src/simulation/engine'`

**Step 3: Implementuj engine**

Vytvoř `backend/src/simulation/engine.js`:

```javascript
// Fyzikální konstanty
const WATER_SPECIFIC_HEAT = 4186; // J / (kg * °C)
const WATER_DENSITY = 1;          // kg / litr

/**
 * Vypočítá energii uloženou v nádrži nad referenční teplotou
 * @param {number} volumeLiters - objem nádrže v litrech
 * @param {number} currentTemp - aktuální teplota vody °C
 * @param {number} refTemp - referenční (minimální použitelná) teplota °C
 * @returns {number} energie v kWh
 */
function calculateHeatEnergy(volumeLiters, currentTemp, refTemp) {
  const massKg = volumeLiters * WATER_DENSITY;
  const deltaT = currentTemp - refTemp;
  const joules = massKg * WATER_SPECIFIC_HEAT * deltaT;
  return joules / 3_600_000; // převod J → kWh
}

/**
 * Vypočítá čas potřebný k ohřevu nádrže
 * @param {number} volumeLiters - objem nádrže v litrech
 * @param {number} fromTemp - počáteční teplota °C
 * @param {number} toTemp - cílová teplota °C
 * @param {number} boilerPowerKw - výkon kotle v kW
 * @returns {number} čas v minutách
 */
function calculateTimeToHeat(volumeLiters, fromTemp, toTemp, boilerPowerKw) {
  const massKg = volumeLiters * WATER_DENSITY;
  const deltaT = toTemp - fromTemp;
  const joules = massKg * WATER_SPECIFIC_HEAT * deltaT;
  const seconds = joules / (boilerPowerKw * 1000);
  return seconds / 60; // převod sekund → minuty
}

/**
 * Vypočítá tepelné ztráty místnosti
 * @param {number} areaM2 - plocha místnosti v m²
 * @param {number} indoorTemp - aktuální vnitřní teplota °C
 * @param {number} outdoorTemp - venkovní teplota °C
 * @returns {number} tepelné ztráty ve W
 */
function calculateHeatLoss(areaM2, indoorTemp, outdoorTemp) {
  // Zjednodušený model: U-faktor 0.5 W/m²°C pro průměrný dům
  // Výška stropu 2.5m, obvod místnosti = 4 * sqrt(area)
  const U_FACTOR = 0.5;
  const ceilingHeight = 2.5;
  const perimeter = 4 * Math.sqrt(areaM2);
  const wallArea = perimeter * ceilingHeight + areaM2; // stěny + strop
  const deltaT = indoorTemp - outdoorTemp;
  return U_FACTOR * wallArea * deltaT; // W
}

/**
 * Vypočítá čas potřebný k vytopení místnosti
 * @param {number} areaM2 - plocha místnosti v m²
 * @param {number} currentTemp - aktuální teplota místnosti °C
 * @param {number} targetTemp - cílová teplota °C
 * @param {number} radiatorPowerW - výkon radiátoru ve W
 * @param {number} outdoorTemp - venkovní teplota °C
 * @returns {number} čas v minutách (nebo Infinity pokud radiátor nestačí)
 */
function calculateRoomHeatTime(areaM2, currentTemp, targetTemp, radiatorPowerW, outdoorTemp) {
  const heatLoss = calculateHeatLoss(areaM2, targetTemp, outdoorTemp);
  const effectivePower = radiatorPowerW - heatLoss; // W

  if (effectivePower <= 0) return Infinity; // radiátor nestačí pokrýt ztráty

  // Tepelná kapacita místnosti: vzduch + nábytek (zjednodušeně)
  const AIR_HEAT_CAPACITY = 1005; // J / (kg * °C)
  const AIR_DENSITY = 1.2;        // kg / m³
  const FURNITURE_FACTOR = 3;     // nábytek má ~3x vyšší tepelnou kapacitu než vzduch
  const volume = areaM2 * 2.5;   // m³
  const massAir = volume * AIR_DENSITY;
  const totalHeatCapacity = massAir * AIR_HEAT_CAPACITY * FURNITURE_FACTOR;

  const deltaT = targetTemp - currentTemp;
  const joulesNeeded = totalHeatCapacity * deltaT;
  const seconds = joulesNeeded / effectivePower;
  return seconds / 60; // minuty
}

/**
 * Hlavní predikční funkce
 * @param {object} state - aktuální stav (tankTemp, settings)
 * @returns {object} predikce
 */
function predict(state) {
  const { tankTemp, settings } = state;
  const { tankVolume, boilerPower, outdoorTemp, rooms } = settings;

  // Cílová teplota nádrže (plný ohřev)
  const targetTankTemp = 80; // °C
  const minUsableTemp = 30;  // °C

  // Čas na plný ohřev nádrže
  const timeToFullTank = calculateTimeToHeat(tankVolume, tankTemp, targetTankTemp, boilerPower);

  // Energie dostupná v nádrži
  const currentEnergy = calculateHeatEnergy(tankVolume, tankTemp, minUsableTemp);
  const fullEnergy = calculateHeatEnergy(tankVolume, targetTankTemp, minUsableTemp);

  // Predikce pro každou místnost
  const roomPredictions = rooms.map(room => {
    const timeToHeat = calculateRoomHeatTime(
      room.area,
      room.currentTemp,
      room.targetTemp,
      room.radiatorPower,
      outdoorTemp
    );

    // Energie potřebná pro vytopení místnosti
    const AIR_HEAT_CAPACITY = 1005;
    const AIR_DENSITY = 1.2;
    const FURNITURE_FACTOR = 3;
    const volume = room.area * 2.5;
    const massAir = volume * AIR_DENSITY;
    const energyNeeded = (massAir * AIR_HEAT_CAPACITY * FURNITURE_FACTOR * (room.targetTemp - room.currentTemp)) / 3_600_000; // kWh

    return {
      id: room.id,
      name: room.name,
      timeToHeatMinutes: Math.round(timeToHeat),
      energyNeededKwh: Math.round(energyNeeded * 100) / 100
    };
  });

  // Celková energie potřebná pro místnosti
  const totalRoomEnergy = roomPredictions.reduce((sum, r) => sum + r.energyNeededKwh, 0);

  // Energie zbývající v nádrži po vytopení místností
  const energyAfterHeating = currentEnergy - totalRoomEnergy;
  const remainingTankTemp = energyAfterHeating > 0
    ? minUsableTemp + (energyAfterHeating / calculateHeatEnergy(tankVolume, 1, 0)) // přibližné
    : minUsableTemp;

  return {
    currentTankTemp: tankTemp,
    currentEnergyKwh: Math.round(currentEnergy * 10) / 10,
    timeToFullTankMinutes: Math.round(timeToFullTank),
    rooms: roomPredictions,
    totalRoomEnergyKwh: Math.round(totalRoomEnergy * 100) / 100,
    energyAfterHeatingKwh: Math.round(energyAfterHeating * 100) / 100,
    tankSufficient: energyAfterHeating > 0
  };
}

module.exports = {
  calculateHeatEnergy,
  calculateTimeToHeat,
  calculateHeatLoss,
  calculateRoomHeatTime,
  predict
};
```

**Step 4: Spusť testy — musí projít**

```bash
cd /Users/plhy/Documents/Cursor/Test/backend
npx jest
```

Expected: `3 passed`

**Step 5: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add backend/
git commit -m "feat: backend - simulační engine s fyzikálním modelem"
git push
```

---

## Task 5: Backend — Route /api/predict a /api/history

**Files:**
- Create: `backend/src/routes/predict.js`
- Create: `backend/src/routes/history.js`

**Step 1: Vytvoř predict route**

Vytvoř `backend/src/routes/predict.js`:

```javascript
const express = require('express');
const router = express.Router();
const state = require('../state');
const engine = require('../simulation/engine');

// POST /api/predict — spočítá predikci na základě aktuálního stavu
router.post('/', (req, res) => {
  const result = engine.predict(state);
  res.json(result);
});

// GET /api/predict — stejné jako POST (pro jednoduchost)
router.get('/', (req, res) => {
  const result = engine.predict(state);
  res.json(result);
});

module.exports = router;
```

**Step 2: Vytvoř history route**

Vytvoř `backend/src/routes/history.js`:

```javascript
const express = require('express');
const router = express.Router();
const state = require('../state');

// GET /api/history — vrátí historii teplot pro grafy
router.get('/', (req, res) => {
  res.json(state.history);
});

// POST /api/history — přidá nový záznam do historie
router.post('/', (req, res) => {
  const { tankTemp, room1Temp, room2Temp } = req.body;

  const record = {
    timestamp: new Date().toISOString(),
    tankTemp: tankTemp ?? state.tankTemp,
    room1Temp: room1Temp ?? state.settings.rooms[0].currentTemp,
    room2Temp: room2Temp ?? state.settings.rooms[1].currentTemp
  };

  state.history.push(record);
  state.tankTemp = record.tankTemp;
  if (room1Temp !== undefined) state.settings.rooms[0].currentTemp = room1Temp;
  if (room2Temp !== undefined) state.settings.rooms[1].currentTemp = room2Temp;

  res.json({ success: true, record });
});

module.exports = router;
```

**Step 3: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add backend/
git commit -m "feat: backend - routes predict a history"
git push
```

---

## Task 6: Backend — Route /api/import (CSV a JSON)

**Files:**
- Create: `backend/src/routes/import.js`
- Create: `backend/uploads/` (složka pro dočasné soubory)

**Step 1: Vytvoř uploads složku a přidej ji do .gitignore**

```bash
mkdir -p /Users/plhy/Documents/Cursor/Test/backend/uploads
```

Přidej do `.gitignore`:
```
backend/uploads/*
!backend/uploads/.gitkeep
```

```bash
touch /Users/plhy/Documents/Cursor/Test/backend/uploads/.gitkeep
```

**Step 2: Vytvoř import route**

Vytvoř `backend/src/routes/import.js`:

```javascript
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const state = require('../state');

const upload = multer({ dest: 'uploads/' });

// POST /api/import — zpracuje nahraný CSV nebo JSON soubor
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Žádný soubor nebyl nahrán' });
  }

  const filePath = req.file.path;
  const originalName = req.file.originalname.toLowerCase();

  try {
    let records = [];

    if (originalName.endsWith('.json')) {
      // Zpracování JSON
      const content = fs.readFileSync(filePath, 'utf-8');
      records = JSON.parse(content);
    } else if (originalName.endsWith('.csv')) {
      // Zpracování CSV
      // Očekávaný formát: timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp
      const content = fs.readFileSync(filePath, 'utf-8');
      records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        cast: true // automaticky převede čísla
      });
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Podporované formáty jsou .csv a .json' });
    }

    // Přidej záznamy do historie
    records.forEach(record => {
      state.history.push({
        timestamp: record.timestamp || new Date().toISOString(),
        tankTemp: record.tankTemp || record.tank_temp || 0,
        room1Temp: record.room1Temp || record.room1_temp || 0,
        room2Temp: record.room2Temp || record.room2_temp || 0
      });
    });

    // Aktualizuj aktuální stav podle posledního záznamu
    if (records.length > 0) {
      const last = records[records.length - 1];
      if (last.tankTemp) state.tankTemp = last.tankTemp;
      if (last.room1Temp) state.settings.rooms[0].currentTemp = last.room1Temp;
      if (last.room2Temp) state.settings.rooms[1].currentTemp = last.room2Temp;
      if (last.outdoorTemp) state.settings.outdoorTemp = last.outdoorTemp;
    }

    // Smaž dočasný soubor
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      recordsImported: records.length,
      currentState: {
        tankTemp: state.tankTemp,
        rooms: state.settings.rooms.map(r => ({ id: r.id, name: r.name, currentTemp: r.currentTemp }))
      }
    });

  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ error: 'Chyba při zpracování souboru: ' + err.message });
  }
});

module.exports = router;
```

**Step 3: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add backend/
git commit -m "feat: backend - import CSV a JSON souborů"
git push
```

---

## Task 7: Frontend — Základní struktura a routing

**Files:**
- Modify: `frontend/src/main.jsx`
- Modify: `frontend/src/App.jsx`
- Create: `frontend/src/pages/Dashboard.jsx`
- Create: `frontend/src/pages/Nastaveni.jsx`
- Create: `frontend/src/pages/Predikce.jsx`
- Create: `frontend/src/pages/Grafy.jsx`
- Create: `frontend/src/components/Navigation.jsx`
- Create: `frontend/src/api/client.js`

**Step 1: Vytvoř API klienta**

Vytvoř `frontend/src/api/client.js`:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

export const getStatus = () => api.get('/status');
export const getSettings = () => api.get('/settings');
export const saveSettings = (data) => api.post('/settings', data);
export const getPredict = () => api.get('/predict');
export const getHistory = () => api.get('/history');
export const addHistory = (data) => api.post('/history', data);
export const importFile = (formData) => api.post('/import', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

**Step 2: Upravi App.jsx pro routing**

Přepis `frontend/src/App.jsx`:

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Nastaveni from './pages/Nastaveni';
import Predikce from './pages/Predikce';
import Grafy from './pages/Grafy';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Navigation />
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/nastaveni" element={<Nastaveni />} />
            <Route path="/predikce" element={<Predikce />} />
            <Route path="/grafy" element={<Grafy />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
```

**Step 3: Vytvoř Navigation komponentu**

Vytvoř `frontend/src/components/Navigation.jsx`:

```jsx
import { NavLink } from 'react-router-dom';

export default function Navigation() {
  return (
    <nav className="nav">
      <h1 className="nav-title">Kotel Simulace</h1>
      <div className="nav-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/nastaveni">Nastavení</NavLink>
        <NavLink to="/predikce">Predikce</NavLink>
        <NavLink to="/grafy">Grafy</NavLink>
      </div>
    </nav>
  );
}
```

**Step 4: Vytvoř placeholder stránky**

Vytvoř `frontend/src/pages/Dashboard.jsx`:
```jsx
export default function Dashboard() {
  return <div><h2>Dashboard</h2><p>Načítání...</p></div>;
}
```

Vytvoř `frontend/src/pages/Nastaveni.jsx`:
```jsx
export default function Nastaveni() {
  return <div><h2>Nastavení</h2></div>;
}
```

Vytvoř `frontend/src/pages/Predikce.jsx`:
```jsx
export default function Predikce() {
  return <div><h2>Predikce</h2></div>;
}
```

Vytvoř `frontend/src/pages/Grafy.jsx`:
```jsx
export default function Grafy() {
  return <div><h2>Grafy</h2></div>;
}
```

**Step 5: Základní CSS**

Přepis `frontend/src/App.css`:

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #e2e8f0;
  min-height: 100vh;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.nav {
  background: #1e293b;
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  border-bottom: 1px solid #334155;
}

.nav-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #f97316;
}

.nav-links {
  display: flex;
  gap: 1rem;
}

.nav-links a {
  color: #94a3b8;
  text-decoration: none;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  transition: all 0.2s;
}

.nav-links a:hover,
.nav-links a.active {
  background: #334155;
  color: #f1f5f9;
}

.content {
  flex: 1;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

h2 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: #f1f5f9;
}

.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 1rem;
}

.stat {
  text-align: center;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: #f97316;
}

.stat-label {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.25rem;
}

input, select {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 6px;
  color: #e2e8f0;
  padding: 0.5rem 0.75rem;
  width: 100%;
  font-size: 1rem;
}

label {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 0.25rem;
}

.form-group {
  margin-bottom: 1rem;
}

button {
  background: #f97316;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.6rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

button:hover {
  background: #ea6c00;
}

button.secondary {
  background: #334155;
}

button.secondary:hover {
  background: #475569;
}

.alert {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.alert.success {
  background: #064e3b;
  border: 1px solid #10b981;
  color: #6ee7b7;
}

.alert.error {
  background: #7f1d1d;
  border: 1px solid #ef4444;
  color: #fca5a5;
}
```

**Step 6: Spusť frontend a ověř**

```bash
cd /Users/plhy/Documents/Cursor/Test/frontend
npm run dev
```

Otevři http://localhost:5173 — měla by se zobrazit navigace se 4 stránkami.

**Step 7: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add frontend/
git commit -m "feat: frontend - základní struktura, routing a navigace"
git push
```

---

## Task 8: Frontend — Dashboard stránka

**Files:**
- Modify: `frontend/src/pages/Dashboard.jsx`

**Step 1: Implementuj Dashboard**

Přepis `frontend/src/pages/Dashboard.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { getStatus, addHistory, importFile } from '../api/client';

export default function Dashboard() {
  const [status, setStatus] = useState(null);
  const [alert, setAlert] = useState(null);
  const [manualInput, setManualInput] = useState({
    tankTemp: '', room1Temp: '', room2Temp: '', outdoorTemp: ''
  });

  useEffect(() => {
    loadStatus();
  }, []);

  async function loadStatus() {
    try {
      const res = await getStatus();
      setStatus(res.data);
    } catch {
      setAlert({ type: 'error', msg: 'Nelze se připojit k backendu. Spusť npm start v backend složce.' });
    }
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    try {
      await addHistory({
        tankTemp: parseFloat(manualInput.tankTemp),
        room1Temp: parseFloat(manualInput.room1Temp),
        room2Temp: parseFloat(manualInput.room2Temp)
      });
      setAlert({ type: 'success', msg: 'Data uložena!' });
      loadStatus();
    } catch {
      setAlert({ type: 'error', msg: 'Chyba při ukládání dat.' });
    }
  }

  async function handleFileImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await importFile(formData);
      setAlert({ type: 'success', msg: `Importováno ${res.data.recordsImported} záznamů.` });
      loadStatus();
    } catch {
      setAlert({ type: 'error', msg: 'Chyba při importu souboru.' });
    }
    e.target.value = '';
  }

  return (
    <div>
      <h2>Dashboard</h2>

      {alert && (
        <div className={`alert ${alert.type}`}>
          {alert.msg}
          <button className="secondary" style={{marginLeft:'1rem', padding:'0.2rem 0.6rem', fontSize:'0.8rem'}}
            onClick={() => setAlert(null)}>×</button>
        </div>
      )}

      {status && (
        <div className="card">
          <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Aktuální stav</h3>
          <div className="grid-3">
            <div className="stat">
              <div className="stat-value">{status.tankTemp}°C</div>
              <div className="stat-label">Teplota nádrže</div>
            </div>
            {status.settings.rooms.map(room => (
              <div className="stat" key={room.id}>
                <div className="stat-value">{room.currentTemp}°C</div>
                <div className="stat-label">{room.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Zadat data ručně</h3>
          <form onSubmit={handleManualSubmit}>
            <div className="form-group">
              <label>Teplota nádrže (°C)</label>
              <input type="number" value={manualInput.tankTemp}
                onChange={e => setManualInput({...manualInput, tankTemp: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Teplota místnost 1 (°C)</label>
              <input type="number" value={manualInput.room1Temp}
                onChange={e => setManualInput({...manualInput, room1Temp: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Teplota místnost 2 (°C)</label>
              <input type="number" value={manualInput.room2Temp}
                onChange={e => setManualInput({...manualInput, room2Temp: e.target.value})} />
            </div>
            <button type="submit">Uložit data</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Import ze souboru</h3>
          <p style={{color:'#94a3b8', marginBottom:'1rem', fontSize:'0.9rem'}}>
            Podporované formáty: CSV, JSON
          </p>
          <p style={{color:'#64748b', marginBottom:'1rem', fontSize:'0.8rem'}}>
            CSV: timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp
          </p>
          <label style={{cursor:'pointer'}}>
            <input type="file" accept=".csv,.json" onChange={handleFileImport}
              style={{display:'none'}} />
            <button type="button" onClick={() => document.querySelector('input[type=file]').click()}>
              Vybrat soubor
            </button>
          </label>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add frontend/
git commit -m "feat: frontend - Dashboard s ručním zadáváním a importem"
git push
```

---

## Task 9: Frontend — Nastavení stránka

**Files:**
- Modify: `frontend/src/pages/Nastaveni.jsx`

**Step 1: Implementuj Nastavení**

Přepis `frontend/src/pages/Nastaveni.jsx`:

```jsx
import { useState, useEffect } from 'react';
import { getSettings, saveSettings } from '../api/client';

export default function Nastaveni() {
  const [settings, setSettings] = useState(null);
  const [tankTemp, setTankTemp] = useState('');
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    getSettings().then(res => {
      setSettings(res.data);
      setTankTemp('');
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    try {
      await saveSettings({
        ...settings,
        tankTemp: tankTemp ? parseFloat(tankTemp) : undefined
      });
      setAlert({ type: 'success', msg: 'Nastavení uloženo!' });
    } catch {
      setAlert({ type: 'error', msg: 'Chyba při ukládání.' });
    }
  }

  function updateRoom(id, field, value) {
    setSettings(prev => ({
      ...prev,
      rooms: prev.rooms.map(r => r.id === id ? { ...r, [field]: parseFloat(value) || value } : r)
    }));
  }

  if (!settings) return <div>Načítání...</div>;

  return (
    <div>
      <h2>Nastavení</h2>

      {alert && (
        <div className={`alert ${alert.type}`}>
          {alert.msg}
          <button className="secondary" style={{marginLeft:'1rem', padding:'0.2rem 0.6rem'}}
            onClick={() => setAlert(null)}>×</button>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="card">
          <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Kotel a nádrž</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Výkon kotle (kW)</label>
              <input type="number" value={settings.boilerPower}
                onChange={e => setSettings({...settings, boilerPower: parseFloat(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Objem akumulační nádrže (litry)</label>
              <input type="number" value={settings.tankVolume}
                onChange={e => setSettings({...settings, tankVolume: parseFloat(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Aktuální teplota nádrže (°C)</label>
              <input type="number" placeholder="např. 45" value={tankTemp}
                onChange={e => setTankTemp(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Venkovní teplota (°C)</label>
              <input type="number" value={settings.outdoorTemp}
                onChange={e => setSettings({...settings, outdoorTemp: parseFloat(e.target.value)})} />
            </div>
          </div>
        </div>

        {settings.rooms.map(room => (
          <div className="card" key={room.id}>
            <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Místnost {room.id}</h3>
            <div className="grid-2">
              <div className="form-group">
                <label>Název místnosti</label>
                <input type="text" value={room.name}
                  onChange={e => updateRoom(room.id, 'name', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Plocha (m²)</label>
                <input type="number" value={room.area}
                  onChange={e => updateRoom(room.id, 'area', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Výkon radiátoru (W)</label>
                <input type="number" value={room.radiatorPower}
                  onChange={e => updateRoom(room.id, 'radiatorPower', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Cílová teplota (°C)</label>
                <input type="number" value={room.targetTemp}
                  onChange={e => updateRoom(room.id, 'targetTemp', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Aktuální teplota místnosti (°C)</label>
                <input type="number" value={room.currentTemp}
                  onChange={e => updateRoom(room.id, 'currentTemp', e.target.value)} />
              </div>
            </div>
          </div>
        ))}

        <button type="submit">Uložit nastavení</button>
      </form>
    </div>
  );
}
```

**Step 2: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add frontend/
git commit -m "feat: frontend - Nastavení stránka"
git push
```

---

## Task 10: Frontend — Predikce stránka

**Files:**
- Modify: `frontend/src/pages/Predikce.jsx`

**Step 1: Implementuj Predikce**

Přepis `frontend/src/pages/Predikce.jsx`:

```jsx
import { useState } from 'react';
import { getPredict } from '../api/client';

function formatTime(minutes) {
  if (!isFinite(minutes)) return 'Nelze vytopít (radiátor nestačí)';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return `${h} hod ${m} min`;
}

export default function Predikce() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handlePredict() {
    setLoading(true);
    setError(null);
    try {
      const res = await getPredict();
      setPrediction(res.data);
    } catch {
      setError('Chyba při výpočtu. Zkontroluj zda běží backend a jsou nastavena data.');
    }
    setLoading(false);
  }

  return (
    <div>
      <h2>Predikce</h2>

      <div className="card">
        <p style={{color:'#94a3b8', marginBottom:'1rem'}}>
          Predikce se počítá na základě aktuálního nastavení kotle, nádrže a místností.
          Nejprve nastav parametry v sekci <strong>Nastavení</strong>.
        </p>
        <button onClick={handlePredict} disabled={loading}>
          {loading ? 'Počítám...' : 'Spočítat predikci'}
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {prediction && (
        <>
          <div className="card">
            <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Akumulační nádrž</h3>
            <div className="grid-3">
              <div className="stat">
                <div className="stat-value">{prediction.currentTankTemp}°C</div>
                <div className="stat-label">Aktuální teplota</div>
              </div>
              <div className="stat">
                <div className="stat-value">{prediction.currentEnergyKwh} kWh</div>
                <div className="stat-label">Energie v nádrži</div>
              </div>
              <div className="stat">
                <div className="stat-value">{formatTime(prediction.timeToFullTankMinutes)}</div>
                <div className="stat-label">Čas do plného ohřevu (80°C)</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Místnosti</h3>
            <div className="grid-2">
              {prediction.rooms.map(room => (
                <div key={room.id} style={{
                  background:'#0f172a', borderRadius:'8px', padding:'1rem',
                  border:'1px solid #334155'
                }}>
                  <h4 style={{color:'#f97316', marginBottom:'0.75rem'}}>{room.name}</h4>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:'0.5rem'}}>
                    <span style={{color:'#94a3b8'}}>Čas vytopení:</span>
                    <strong>{formatTime(room.timeToHeatMinutes)}</strong>
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <span style={{color:'#94a3b8'}}>Potřebná energie:</span>
                    <strong>{room.energyNeededKwh} kWh</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{marginBottom:'1rem', color:'#94a3b8'}}>Bilance energie</h3>
            <div className="grid-3">
              <div className="stat">
                <div className="stat-value">{prediction.currentEnergyKwh} kWh</div>
                <div className="stat-label">Energie v nádrži nyní</div>
              </div>
              <div className="stat">
                <div className="stat-value">{prediction.totalRoomEnergyKwh} kWh</div>
                <div className="stat-label">Potřeba pro místnosti</div>
              </div>
              <div className="stat">
                <div className="stat-value"
                  style={{color: prediction.tankSufficient ? '#10b981' : '#ef4444'}}>
                  {prediction.energyAfterHeatingKwh} kWh
                </div>
                <div className="stat-label">Zbyde v nádrži</div>
              </div>
            </div>
            {!prediction.tankSufficient && (
              <div className="alert error" style={{marginTop:'1rem'}}>
                Nádrž nemá dost energie pro vytopení všech místností. Je potřeba přitopit.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add frontend/
git commit -m "feat: frontend - Predikce stránka s výpočty"
git push
```

---

## Task 11: Frontend — Grafy stránka

**Files:**
- Modify: `frontend/src/pages/Grafy.jsx`

**Step 1: Implementuj Grafy**

Přepis `frontend/src/pages/Grafy.jsx`:

```jsx
import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { getHistory } from '../api/client';

function formatTimestamp(ts) {
  const d = new Date(ts);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export default function Grafy() {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getHistory()
      .then(res => setHistory(res.data.map(r => ({
        ...r,
        time: formatTimestamp(r.timestamp)
      }))))
      .catch(() => setError('Chyba při načítání dat.'));
  }, []);

  if (error) return <div className="alert error">{error}</div>;

  return (
    <div>
      <h2>Grafy</h2>

      {history.length === 0 ? (
        <div className="card">
          <p style={{color:'#94a3b8'}}>
            Zatím nejsou žádná data. Přidej záznamy přes Dashboard nebo importuj soubor.
          </p>
        </div>
      ) : (
        <>
          <div className="card">
            <h3 style={{marginBottom:'1.5rem', color:'#94a3b8'}}>Teplota akumulační nádrže</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="°C" />
                <Tooltip
                  contentStyle={{background:'#1e293b', border:'1px solid #334155'}}
                  labelStyle={{color:'#f1f5f9'}}
                />
                <Legend />
                <Line type="monotone" dataKey="tankTemp" name="Nádrž"
                  stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 style={{marginBottom:'1.5rem', color:'#94a3b8'}}>Teploty místností</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="°C" />
                <Tooltip
                  contentStyle={{background:'#1e293b', border:'1px solid #334155'}}
                  labelStyle={{color:'#f1f5f9'}}
                />
                <Legend />
                <Line type="monotone" dataKey="room1Temp" name="Místnost 1"
                  stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="room2Temp" name="Místnost 2"
                  stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 style={{marginBottom:'1.5rem', color:'#94a3b8'}}>Všechny teploty</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="°C" />
                <Tooltip
                  contentStyle={{background:'#1e293b', border:'1px solid #334155'}}
                  labelStyle={{color:'#f1f5f9'}}
                />
                <Legend />
                <Line type="monotone" dataKey="tankTemp" name="Nádrž"
                  stroke="#f97316" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="room1Temp" name="Místnost 1"
                  stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="room2Temp" name="Místnost 2"
                  stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add frontend/
git commit -m "feat: frontend - Grafy stránka s Recharts"
git push
```

---

## Task 12: Finální test celé aplikace

**Step 1: Spusť backend**

```bash
cd /Users/plhy/Documents/Cursor/Test/backend
npm start
```

Expected: `Backend běží na http://localhost:3000`

**Step 2: Spusť frontend (nový terminál)**

```bash
cd /Users/plhy/Documents/Cursor/Test/frontend
npm run dev
```

Expected: `Local: http://localhost:5173`

**Step 3: Otestuj flow**

1. Otevři http://localhost:5173
2. Jdi do **Nastavení** — nastav výkon kotle (20kW), objem nádrže (500L), místnosti
3. Jdi na **Dashboard** — zadej teploty ručně (nádrž: 45°C, místnost 1: 16°C, místnost 2: 14°C)
4. Klikni "Uložit data"
5. Jdi na **Predikce** — klikni "Spočítat predikci", zkontroluj výsledky
6. Jdi na **Grafy** — zkontroluj že se zobrazují grafy

**Step 4: Finální push**

```bash
cd /Users/plhy/Documents/Cursor/Test
git add .
git commit -m "feat: kompletní aplikace - boiler simulation"
git push
```

---

## Shrnutí struktury projektu

Po dokončení budeš mít:

```
Test/
├── .gitignore
├── README.md
├── docs/
│   └── plans/
│       ├── 2026-03-03-boiler-simulation-design.md
│       └── 2026-03-03-boiler-simulation-plan.md
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── index.js          ← Express server
│   │   ├── state.js          ← Centrální data
│   │   ├── routes/
│   │   │   ├── status.js
│   │   │   ├── settings.js
│   │   │   ├── predict.js
│   │   │   ├── history.js
│   │   │   └── import.js
│   │   └── simulation/
│   │       └── engine.js     ← Fyzikální výpočty
│   ├── tests/
│   │   └── engine.test.js
│   └── uploads/              ← Dočasné soubory (prázdné)
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx           ← Routing
        ├── App.css           ← Styly
        ├── api/
        │   └── client.js     ← Axios volání
        ├── components/
        │   └── Navigation.jsx
        └── pages/
            ├── Dashboard.jsx ← Ruční zadávání + import
            ├── Nastaveni.jsx ← Parametry kotle/místností
            ├── Predikce.jsx  ← Výpočet predikce
            └── Grafy.jsx     ← Recharts grafy
```

## Jak funguje GitHub workflow

```
Lokální kód → git add → git commit → git push → GitHub
```

- `git add <soubor>` — připraví soubor k commitu
- `git commit -m "zpráva"` — uloží snapshot změn lokálně
- `git push` — nahraje commity na GitHub
- `git status` — zobrazí co je změněno/nepřidáno
- `git log --oneline` — zobrazí historii commitů
