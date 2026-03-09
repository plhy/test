import { useState, useEffect, useRef } from 'react';
import { getStatus, postSettings, importFile } from '../api/client';
import './Dashboard.css';

export default function Dashboard() {
  const [status, setStatus] = useState(null);
  const [tankTemp, setTankTemp] = useState('');
  const [roomTemps, setRoomTemps] = useState({});
  const [saveMsg, setSaveMsg] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    fetchStatus();
  }, []);

  async function fetchStatus() {
    try {
      const res = await getStatus();
      const data = res.data;
      setStatus(data);
      setTankTemp(data.tankTemp);
      const temps = {};
      data.settings.rooms.forEach(r => { temps[r.id] = r.currentTemp; });
      setRoomTemps(temps);
    } catch {
      setSaveMsg('Chyba: nelze načíst data ze serveru.');
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      const rooms = status.settings.rooms.map(r => ({
        ...r,
        currentTemp: parseFloat(roomTemps[r.id]) ?? r.currentTemp
      }));
      await postSettings({ tankTemp: parseFloat(tankTemp), rooms });
      setSaveMsg('Uloženo.');
      fetchStatus();
    } catch {
      setSaveMsg('Chyba při ukládání.');
    }
    setTimeout(() => setSaveMsg(''), 3000);
  }

  async function handleImport(e) {
    e.preventDefault();
    const file = fileRef.current.files[0];
    if (!file) { setImportMsg('Vyberte soubor.'); return; }
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await importFile(formData);
      setImportMsg(`Importováno ${res.data.imported} záznamů.`);
      fetchStatus();
    } catch {
      setImportMsg('Chyba při importu.');
    }
    setTimeout(() => setImportMsg(''), 4000);
  }

  return (
    <div className="page dashboard">
      <h1>Dashboard</h1>

      {status && (
        <div className="status-bar">
          <span>Nádrž: <strong>{status.tankTemp} °C</strong></span>
          {status.settings.rooms.map(r => (
            <span key={r.id}>{r.name}: <strong>{r.currentTemp} °C</strong></span>
          ))}
        </div>
      )}

      <div className="dashboard-grid">
        <section className="card">
          <h2>Ruční zadání dat</h2>
          <form onSubmit={handleSave}>
            <label>
              Teplota nádrže (°C)
              <input
                type="number"
                step="0.1"
                value={tankTemp}
                onChange={e => setTankTemp(e.target.value)}
                required
              />
            </label>

            {status?.settings.rooms.map(r => (
              <label key={r.id}>
                {r.name} — aktuální teplota (°C)
                <input
                  type="number"
                  step="0.1"
                  value={roomTemps[r.id] ?? ''}
                  onChange={e => setRoomTemps(prev => ({ ...prev, [r.id]: e.target.value }))}
                  required
                />
              </label>
            ))}

            <button type="submit">Uložit</button>
            {saveMsg && <p className="msg">{saveMsg}</p>}
          </form>
        </section>

        <section className="card">
          <h2>Import souboru (CSV / JSON)</h2>
          <p className="hint">
            CSV: <code>timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp</code><br />
            JSON: pole objektů se stejnými klíči
          </p>
          <form onSubmit={handleImport}>
            <label>
              Soubor
              <input type="file" accept=".csv,.json" ref={fileRef} />
            </label>
            <button type="submit">Importovat</button>
            {importMsg && <p className="msg">{importMsg}</p>}
          </form>
        </section>
      </div>
    </div>
  );
}
