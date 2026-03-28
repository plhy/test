# Home Assistant Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Připojit backend k Home Assistant REST API a zobrazovat živá data kotle, nádrže, mixu a místností na Dashboardu.

**Architecture:** Backend periodicky polluje HA REST API (`GET /api/states/{entity_id}`) s Bearer tokenem, ukládá data do in-memory `state.haData`. Frontend zobrazuje haData na Dashboardu a konfiguraci entity mappingu v Nastavení. Simulační engine a předpovědi zůstávají oddělené.

**Tech Stack:** Node.js built-in `fetch` (Node 18+), Express 5, React 18, Jest

---

## Entity mapping (14 entit)

| Klíč | Typ | Popis |
|------|-----|-------|
| `boilerStatus` | binary_sensor | topí / netopí |
| `boilerPower` | sensor | výkon v % |
| `boilerRuntime` | sensor | jak dlouho běží (min) |
| `boilerFan` | binary_sensor | odsávací ventilátor |
| `boilerPump` | binary_sensor | čerpadlo kotle |
| `flueGasTemp` | sensor | teplota spalin °C |
| `tankTempTop` | sensor | horní teplota nádrže °C |
| `tankTempBottom` | sensor | dolní teplota nádrže °C |
| `mixPump` | binary_sensor | čerpadlo mixu |
| `mixTargetTemp` | sensor | cílová teplota mixu °C |
| `mixCurrentTemp` | sensor | teplota směšovače °C |
| `room1Temp` | sensor | obývák °C |
| `room2Temp` | sensor | pokojík °C |
| `outdoorTemp` | sensor | venkovní teplota °C |

---

### Task 1: Rozšíření state.js o haConfig a haData

**Files:**
- Modify: `backend/src/state.js`

**Step 1: Přidej haConfig a haData do state**

Přidej na konec objektu `state` v `backend/src/state.js`:

```js
const state = {
  settings: { /* ... stávající ... */ },
  tankTemp: 40,
  history: [],

  haConfig: {
    enabled: false,
    url: '',            // např. http://homeassistant.local:8123
    token: '',          // Long-Lived Access Token
    pollInterval: 300,  // sekundy
    entityMap: {
      boilerStatus:    '',
      boilerPower:     '',
      boilerRuntime:   '',
      boilerFan:       '',
      boilerPump:      '',
      flueGasTemp:     '',
      tankTempTop:     '',
      tankTempBottom:  '',
      mixPump:         '',
      mixTargetTemp:   '',
      mixCurrentTemp:  '',
      room1Temp:       '',
      room2Temp:       '',
      outdoorTemp:     ''
    }
  },

  haData: {
    lastSync: null,   // ISO timestamp posledního úspěšného fetche
    error: null,      // string chybové zprávy nebo null
    boilerStatus:    null,
    boilerPower:     null,
    boilerRuntime:   null,
    boilerFan:       null,
    boilerPump:      null,
    flueGasTemp:     null,
    tankTempTop:     null,
    tankTempBottom:  null,
    mixPump:         null,
    mixTargetTemp:   null,
    mixCurrentTemp:  null,
    room1Temp:       null,
    room2Temp:       null,
    outdoorTemp:     null
  }
};
```

**Step 2: Commit**

```bash
git add backend/src/state.js
git commit -m "feat: ha-integration - rozšíření state o haConfig a haData"
```

---

### Task 2: haPoller service (TDD)

**Files:**
- Create: `backend/src/services/haPoller.js`
- Create: `backend/tests/haPoller.test.js`

**Step 1: Napiš failing testy**

Vytvoř `backend/tests/haPoller.test.js`:

```js
const { fetchHaEntity, syncFromHA } = require('../src/services/haPoller');

describe('fetchHaEntity', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('vrátí state value pro sensor entitu', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ state: '68.5', attributes: {} })
    });

    const result = await fetchHaEntity(
      'http://ha.local:8123',
      'mytoken',
      'sensor.tank_top'
    );

    expect(result).toBe('68.5');
    expect(global.fetch).toHaveBeenCalledWith(
      'http://ha.local:8123/api/states/sensor.tank_top',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer mytoken'
        })
      })
    );
  });

  test('vrátí null pokud entita neexistuje (404)', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 404 });

    const result = await fetchHaEntity('http://ha.local:8123', 'tok', 'sensor.missing');
    expect(result).toBeNull();
  });

  test('vrátí null při network chybě', async () => {
    global.fetch.mockRejectedValue(new Error('network error'));

    const result = await fetchHaEntity('http://ha.local:8123', 'tok', 'sensor.x');
    expect(result).toBeNull();
  });
});

describe('syncFromHA', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('aktualizuje haData pro nakonfigurované entity', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ state: '72', attributes: {} })
    });

    const fakeState = {
      haConfig: {
        enabled: true,
        url: 'http://ha.local:8123',
        token: 'tok',
        entityMap: {
          tankTempTop: 'sensor.tank_top',
          boilerStatus: '',       // prázdný — přeskočit
          boilerPower: '',
          boilerRuntime: '',
          boilerFan: '',
          boilerPump: '',
          flueGasTemp: '',
          tankTempBottom: '',
          mixPump: '',
          mixTargetTemp: '',
          mixCurrentTemp: '',
          room1Temp: '',
          room2Temp: '',
          outdoorTemp: ''
        }
      },
      haData: {
        lastSync: null, error: null,
        tankTempTop: null, boilerStatus: null, boilerPower: null,
        boilerRuntime: null, boilerFan: null, boilerPump: null,
        flueGasTemp: null, tankTempBottom: null, mixPump: null,
        mixTargetTemp: null, mixCurrentTemp: null, room1Temp: null,
        room2Temp: null, outdoorTemp: null
      }
    };

    await syncFromHA(fakeState);

    expect(fakeState.haData.tankTempTop).toBe('72');
    expect(fakeState.haData.lastSync).not.toBeNull();
    expect(fakeState.haData.error).toBeNull();
  });

  test('nastaví error pokud fetch selže', async () => {
    global.fetch.mockRejectedValue(new Error('timeout'));

    const fakeState = {
      haConfig: {
        enabled: true,
        url: 'http://ha.local:8123',
        token: 'tok',
        entityMap: { tankTempTop: 'sensor.tank_top',
          boilerStatus: '', boilerPower: '', boilerRuntime: '',
          boilerFan: '', boilerPump: '', flueGasTemp: '',
          tankTempBottom: '', mixPump: '', mixTargetTemp: '',
          mixCurrentTemp: '', room1Temp: '', room2Temp: '', outdoorTemp: '' }
      },
      haData: { lastSync: null, error: null, tankTempTop: null,
        boilerStatus: null, boilerPower: null, boilerRuntime: null,
        boilerFan: null, boilerPump: null, flueGasTemp: null,
        tankTempBottom: null, mixPump: null, mixTargetTemp: null,
        mixCurrentTemp: null, room1Temp: null, room2Temp: null, outdoorTemp: null }
    };

    await syncFromHA(fakeState);

    expect(fakeState.haData.error).toMatch(/timeout/);
  });

  test('přeskočí sync pokud enabled=false', async () => {
    const fakeState = {
      haConfig: { enabled: false, url: 'http://ha.local:8123', token: 'tok', entityMap: {} },
      haData: { lastSync: null, error: null }
    };

    await syncFromHA(fakeState);

    expect(global.fetch).not.toHaveBeenCalled();
    expect(fakeState.haData.lastSync).toBeNull();
  });
});
```

**Step 2: Spusť testy — ověř, že padají**

```bash
cd backend && npx jest tests/haPoller.test.js --no-coverage
```

Očekávaný výstup: `Cannot find module '../src/services/haPoller'`

**Step 3: Vytvoř implementaci**

Vytvoř `backend/src/services/haPoller.js`:

```js
// haPoller.js — načítá data z Home Assistant REST API

/**
 * Načte stav jedné entity z HA.
 * @returns {string|null} hodnota entity nebo null při chybě
 */
async function fetchHaEntity(url, token, entityId) {
  try {
    const res = await fetch(`${url}/api/states/${entityId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.state;
  } catch {
    return null;
  }
}

/**
 * Synchronizuje všechny nakonfigurované entity z HA do state.haData.
 * Přeskočí entity s prázdným entity_id.
 */
async function syncFromHA(state) {
  if (!state.haConfig.enabled) return;

  const { url, token, entityMap } = state.haConfig;
  const keys = Object.keys(entityMap);

  try {
    const results = await Promise.all(
      keys
        .filter(key => entityMap[key])
        .map(async key => {
          const value = await fetchHaEntity(url, token, entityMap[key]);
          return { key, value };
        })
    );

    results.forEach(({ key, value }) => {
      state.haData[key] = value;
    });

    state.haData.lastSync = new Date().toISOString();
    state.haData.error = null;
  } catch (err) {
    state.haData.error = err.message;
  }
}

/**
 * Spustí periodický polling.
 * @param {object} state - centrální state
 * @returns {NodeJS.Timeout} timer pro případné zastavení
 */
function startPoller(state) {
  const intervalMs = (state.haConfig.pollInterval || 300) * 1000;
  return setInterval(() => syncFromHA(state), intervalMs);
}

module.exports = { fetchHaEntity, syncFromHA, startPoller };
```

**Step 4: Spusť testy — ověř, že prochází**

```bash
cd backend && npx jest tests/haPoller.test.js --no-coverage
```

Očekávaný výstup: `Tests: 5 passed, 5 total`

**Step 5: Commit**

```bash
git add backend/src/services/haPoller.js backend/tests/haPoller.test.js
git commit -m "feat: ha-integration - haPoller service s testy"
```

---

### Task 3: /api/ha route

**Files:**
- Create: `backend/src/routes/ha.js`

**Step 1: Vytvoř route soubor**

Vytvoř `backend/src/routes/ha.js`:

```js
const express = require('express');
const router = express.Router();
const state = require('../state');
const { syncFromHA } = require('../services/haPoller');

// GET /api/ha/config — vrátí haConfig (bez tokenu v odpovědi pro bezpečnost)
router.get('/config', (req, res) => {
  const { token, ...safeConfig } = state.haConfig;
  res.json({ ...safeConfig, hasToken: !!token });
});

// POST /api/ha/config — uloží haConfig
router.post('/config', (req, res) => {
  const { enabled, url, token, pollInterval, entityMap } = req.body;

  if (enabled !== undefined) state.haConfig.enabled = !!enabled;
  if (url !== undefined) state.haConfig.url = url;
  if (token !== undefined && token !== '') state.haConfig.token = token;
  if (pollInterval !== undefined) state.haConfig.pollInterval = Number(pollInterval);
  if (entityMap !== undefined) {
    state.haConfig.entityMap = { ...state.haConfig.entityMap, ...entityMap };
  }

  res.json({ success: true });
});

// POST /api/ha/sync — okamžitá synchronizace
router.post('/sync', async (req, res) => {
  if (!state.haConfig.enabled) {
    return res.status(400).json({ error: 'HA integrace není povolena' });
  }
  await syncFromHA(state);
  res.json({
    success: !state.haData.error,
    haData: state.haData,
    error: state.haData.error
  });
});

// GET /api/ha/data — vrátí aktuální haData
router.get('/data', (req, res) => {
  res.json(state.haData);
});

module.exports = router;
```

**Step 2: Commit**

```bash
git add backend/src/routes/ha.js
git commit -m "feat: ha-integration - /api/ha route (config, sync, data)"
```

---

### Task 4: Registrace route a start polleru v index.js

**Files:**
- Modify: `backend/src/index.js`

**Step 1: Přidej route a poller do index.js**

Uprav `backend/src/index.js`:

```js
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
app.use('/api/ha', require('./routes/ha'));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend běží na http://localhost:${PORT}`);

  // Spusť HA poller pokud je integrace povolena
  const state = require('./state');
  const { startPoller } = require('./services/haPoller');
  if (state.haConfig.enabled) {
    startPoller(state);
    console.log(`HA poller spuštěn (interval: ${state.haConfig.pollInterval}s)`);
  }
});
```

**Step 2: Ověř, že backend nastartuje bez chyb**

```bash
cd backend && node src/index.js
```

Očekávaný výstup: `Backend běží na http://localhost:3000`
Ukonči: `Ctrl+C`

**Step 3: Ověř endpoint manuálně**

```bash
curl http://localhost:3000/api/ha/config
```

Očekávaný výstup:
```json
{"enabled":false,"url":"","hasToken":false,"pollInterval":300,"entityMap":{...}}
```

**Step 4: Spusť všechny testy**

```bash
cd backend && npx jest --no-coverage
```

Očekávaný výstup: všechny testy zelené.

**Step 5: Commit**

```bash
git add backend/src/index.js
git commit -m "feat: ha-integration - registrace /api/ha route a start polleru"
```

---

### Task 5: Frontend API client

**Files:**
- Modify: `frontend/src/api/client.js`

**Step 1: Přidej HA volání do client.js**

Přidej na konec `frontend/src/api/client.js` (před `export default api`):

```js
export const getHaConfig  = ()     => api.get('/ha/config');
export const postHaConfig = (data) => api.post('/ha/config', data);
export const postHaSync   = ()     => api.post('/ha/sync');
export const getHaData    = ()     => api.get('/ha/data');
```

**Step 2: Commit**

```bash
git add frontend/src/api/client.js
git commit -m "feat: ha-integration - HA api volání v client.js"
```

---

### Task 6: Nastavení — sekce Home Assistant

**Files:**
- Modify: `frontend/src/pages/Nastaveni.jsx`

**Step 1: Přidej HA config sekci do Nastavení**

Na začátek souboru přidej import:
```js
import { getSettings, postSettings, getHaConfig, postHaConfig } from '../api/client';
```

Přidej state pro HA konfiguraci (za stávající useState hooky):
```js
const [ha, setHa] = useState({
  enabled: false,
  url: '',
  token: '',
  pollInterval: 300,
  entityMap: {
    boilerStatus: '', boilerPower: '', boilerRuntime: '',
    boilerFan: '', boilerPump: '', flueGasTemp: '',
    tankTempTop: '', tankTempBottom: '',
    mixPump: '', mixTargetTemp: '', mixCurrentTemp: '',
    room1Temp: '', room2Temp: '', outdoorTemp: ''
  }
});
const [haMsg, setHaMsg] = useState('');
```

Přidej načtení HA config do useEffect:
```js
useEffect(() => {
  getSettings().then(res => { /* stávající kód */ });
  getHaConfig().then(res => {
    setHa(prev => ({ ...prev, ...res.data, token: '' }));
  });
}, []);
```

Přidej handler pro uložení HA config:
```js
async function handleSaveHa(e) {
  e.preventDefault();
  try {
    await postHaConfig({
      enabled: ha.enabled,
      url: ha.url,
      token: ha.token || undefined,
      pollInterval: Number(ha.pollInterval),
      entityMap: ha.entityMap
    });
    setHaMsg('Nastavení HA uloženo.');
  } catch {
    setHaMsg('Chyba při ukládání HA.');
  }
  setTimeout(() => setHaMsg(''), 3000);
}
```

Přidej sekci do JSX (za stávající form, jako samostatný form):

```jsx
<form onSubmit={handleSaveHa}>
  <section className="card">
    <h2>Home Assistant</h2>

    <div className="fields-row">
      <label className="label-checkbox">
        <input
          type="checkbox"
          checked={ha.enabled}
          onChange={e => setHa(prev => ({ ...prev, enabled: e.target.checked }))}
        />
        Povolit HA integraci
      </label>
    </div>

    <div className="fields-row">
      <label>
        URL Home Assistant
        <input
          type="url"
          placeholder="http://homeassistant.local:8123"
          value={ha.url}
          onChange={e => setHa(prev => ({ ...prev, url: e.target.value }))}
        />
      </label>
      <label>
        Long-Lived Token
        <input
          type="password"
          placeholder={ha.hasToken ? '(uložen)' : 'vložte token'}
          value={ha.token}
          onChange={e => setHa(prev => ({ ...prev, token: e.target.value }))}
        />
      </label>
      <label>
        Interval pollingu (s)
        <input
          type="number"
          min="30"
          value={ha.pollInterval}
          onChange={e => setHa(prev => ({ ...prev, pollInterval: e.target.value }))}
        />
      </label>
    </div>

    <h3>Mapování entit</h3>
    <div className="entity-map-grid">
      {[
        ['boilerStatus',   'Stav kotle (binary_sensor)'],
        ['boilerPower',    'Výkon kotle % (sensor)'],
        ['boilerRuntime',  'Doba běhu (sensor)'],
        ['boilerFan',      'Ventilátor (binary_sensor)'],
        ['boilerPump',     'Čerpadlo kotle (binary_sensor)'],
        ['flueGasTemp',    'Teplota spalin (sensor)'],
        ['tankTempTop',    'Nádrž — horní (sensor)'],
        ['tankTempBottom', 'Nádrž — dolní (sensor)'],
        ['mixPump',        'Čerpadlo mixu (binary_sensor)'],
        ['mixTargetTemp',  'Cílová teplota mixu (sensor)'],
        ['mixCurrentTemp', 'Teplota směšovače (sensor)'],
        ['room1Temp',      'Obývák (sensor)'],
        ['room2Temp',      'Pokojík (sensor)'],
        ['outdoorTemp',    'Venkovní teplota (sensor)']
      ].map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            type="text"
            placeholder="sensor.entity_id"
            value={ha.entityMap[key] || ''}
            onChange={e => setHa(prev => ({
              ...prev,
              entityMap: { ...prev.entityMap, [key]: e.target.value }
            }))}
          />
        </label>
      ))}
    </div>
  </section>

  <div className="form-footer">
    <button type="submit" className="btn-save">Uložit HA nastavení</button>
    {haMsg && <span className="msg">{haMsg}</span>}
  </div>
</form>
```

**Step 2: Přidej CSS pro entity-map-grid do Nastaveni.css**

Přidej na konec `frontend/src/pages/Nastaveni.css`:

```css
.entity-map-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.75rem;
}

.label-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.label-checkbox input[type="checkbox"] {
  width: auto;
  margin: 0;
}
```

**Step 3: Commit**

```bash
git add frontend/src/pages/Nastaveni.jsx frontend/src/pages/Nastaveni.css
git commit -m "feat: ha-integration - HA config sekce v Nastavení"
```

---

### Task 7: Dashboard — live HA data panel

**Files:**
- Modify: `frontend/src/pages/Dashboard.jsx`

**Step 1: Přidej HA data panel do Dashboardu**

Na začátek souboru přidej import:
```js
import { getStatus, postSettings, importFile, getHaData, postHaSync } from '../api/client';
```

Přidej state pro haData:
```js
const [haData, setHaData] = useState(null);
const [syncMsg, setSyncMsg] = useState('');
```

Přidej fetchHaData funkci a zavolej ji v useEffect:
```js
async function fetchHaData() {
  try {
    const res = await getHaData();
    setHaData(res.data);
  } catch {
    // HA data jsou volitelná
  }
}

useEffect(() => {
  fetchStatus();
  fetchHaData();
}, []);
```

Přidej handler pro manuální sync:
```js
async function handleHaSync() {
  setSyncMsg('Synchronizuji...');
  try {
    const res = await postHaSync();
    if (res.data.success) {
      setHaData(res.data.haData);
      setSyncMsg('Synchronizováno.');
    } else {
      setSyncMsg(`Chyba: ${res.data.error}`);
    }
  } catch {
    setSyncMsg('Chyba synchronizace.');
  }
  setTimeout(() => setSyncMsg(''), 4000);
}
```

Helper funkce pro formátování (přidej nad `return`):
```js
function boolIcon(val) {
  if (val === null || val === undefined) return '—';
  const on = val === 'on' || val === true || val === '1';
  return on ? '● ' : '○ ';
}

function tempVal(val) {
  return val !== null && val !== undefined ? `${parseFloat(val).toFixed(1)} °C` : '—';
}

function syncAgo(lastSync) {
  if (!lastSync) return 'nikdy';
  const diff = Math.floor((Date.now() - new Date(lastSync)) / 1000);
  if (diff < 60) return `před ${diff}s`;
  return `před ${Math.floor(diff / 60)}min`;
}
```

Přidej HA panel do JSX (za stávající `status-bar`, před `dashboard-grid`):

```jsx
{haData && (
  <div className="ha-panel">
    <div className="ha-header">
      <span className="ha-title">Home Assistant</span>
      <span className="ha-sync-info">Sync: {syncAgo(haData.lastSync)}</span>
      <button className="btn-sync" onClick={handleHaSync}>Sync nyní</button>
      {syncMsg && <span className="msg">{syncMsg}</span>}
      {haData.error && <span className="ha-error">Chyba: {haData.error}</span>}
    </div>

    <div className="ha-grid">
      <div className="ha-card">
        <h3>Kotel</h3>
        <div className="ha-row">
          <span>Stav</span>
          <strong>{boolIcon(haData.boilerStatus)}{haData.boilerStatus === 'on' ? 'Topí' : haData.boilerStatus === 'off' ? 'Netopí' : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Výkon</span>
          <strong>{haData.boilerPower !== null ? `${haData.boilerPower} %` : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Doba běhu</span>
          <strong>{haData.boilerRuntime !== null ? `${haData.boilerRuntime} min` : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Ventilátor</span>
          <strong>{boolIcon(haData.boilerFan)}{haData.boilerFan === 'on' ? 'Běží' : haData.boilerFan === 'off' ? 'Stop' : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Čerpadlo</span>
          <strong>{boolIcon(haData.boilerPump)}{haData.boilerPump === 'on' ? 'Běží' : haData.boilerPump === 'off' ? 'Stop' : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Spaliny</span>
          <strong>{tempVal(haData.flueGasTemp)}</strong>
        </div>
      </div>

      <div className="ha-card">
        <h3>Nádrž</h3>
        <div className="ha-row">
          <span>↑ Horní</span>
          <strong>{tempVal(haData.tankTempTop)}</strong>
        </div>
        <div className="ha-row">
          <span>↓ Dolní</span>
          <strong>{tempVal(haData.tankTempBottom)}</strong>
        </div>
        <h3 style={{marginTop: '1rem'}}>Mix</h3>
        <div className="ha-row">
          <span>Čerpadlo</span>
          <strong>{boolIcon(haData.mixPump)}{haData.mixPump === 'on' ? 'Běží' : haData.mixPump === 'off' ? 'Stop' : '—'}</strong>
        </div>
        <div className="ha-row">
          <span>Cíl</span>
          <strong>{tempVal(haData.mixTargetTemp)}</strong>
        </div>
        <div className="ha-row">
          <span>Směšovač</span>
          <strong>{tempVal(haData.mixCurrentTemp)}</strong>
        </div>
      </div>

      <div className="ha-card">
        <h3>Místnosti</h3>
        <div className="ha-row">
          <span>Obývák</span>
          <strong>{tempVal(haData.room1Temp)}</strong>
        </div>
        <div className="ha-row">
          <span>Pokojík</span>
          <strong>{tempVal(haData.room2Temp)}</strong>
        </div>
        <div className="ha-row">
          <span>Venku</span>
          <strong>{tempVal(haData.outdoorTemp)}</strong>
        </div>
      </div>
    </div>
  </div>
)}
```

**Step 2: Přidej CSS pro HA panel do Dashboard.css**

Přidej na konec `frontend/src/pages/Dashboard.css`:

```css
.ha-panel {
  background: var(--card-bg, #1e1e2e);
  border: 1px solid var(--border, #333);
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
}

.ha-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.ha-title {
  font-weight: 700;
  font-size: 1rem;
}

.ha-sync-info {
  color: var(--text-muted, #888);
  font-size: 0.85rem;
}

.ha-error {
  color: #e06c75;
  font-size: 0.85rem;
}

.btn-sync {
  padding: 0.25rem 0.75rem;
  font-size: 0.85rem;
  cursor: pointer;
}

.ha-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.ha-card {
  background: var(--bg, #13131f);
  border-radius: 6px;
  padding: 0.75rem 1rem;
}

.ha-card h3 {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted, #888);
  margin: 0 0 0.5rem;
}

.ha-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.2rem 0;
  font-size: 0.9rem;
  border-bottom: 1px solid var(--border, #2a2a3a);
}

.ha-row:last-child {
  border-bottom: none;
}

.ha-row span {
  color: var(--text-muted, #888);
}
```

**Step 3: Commit**

```bash
git add frontend/src/pages/Dashboard.jsx frontend/src/pages/Dashboard.css
git commit -m "feat: ha-integration - live HA data panel na Dashboardu"
```

---

## Hotovo

Po dokončení všech tasků:

1. Spusť `cd backend && npx jest --no-coverage` — všechny testy zelené
2. Spusť backend: `cd backend && npm start`
3. Spusť frontend: `cd frontend && npm run dev`
4. Jdi na Nastavení → sekce Home Assistant → vlož HA URL, token, entity IDs → Uložit
5. Jdi na Dashboard → panel Home Assistant → klikni "Sync nyní"
