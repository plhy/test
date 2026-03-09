import { useState } from 'react';
import { postPredict } from '../api/client';
import './Predikce.css';

function formatMinutes(min) {
  if (!isFinite(min) || min === null) return '—';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

export default function Predikce() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCalculate() {
    setLoading(true);
    setError('');
    try {
      const res = await postPredict();
      setResult(res.data);
    } catch {
      setError('Chyba: nelze se připojit k serveru.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page predikce">
      <h1>Predikce</h1>
      <p className="subtitle">
        Výpočet vychází z aktuálního stavu nádrže a nastavení místností.
      </p>

      <button className="btn-calc" onClick={handleCalculate} disabled={loading}>
        {loading ? 'Počítám…' : 'Spočítat predikci'}
      </button>
      {error && <p className="error">{error}</p>}

      {result && (
        <div className="results">
          <div className="summary-grid">
            <div className="stat-card">
              <span className="stat-label">Teplota nádrže</span>
              <span className="stat-value">{result.currentTankTemp} °C</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Energie v nádrži</span>
              <span className="stat-value">{result.currentEnergyKwh} kWh</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Čas ohřevu nádrže na 80 °C</span>
              <span className="stat-value">{formatMinutes(result.timeToFullTankMinutes)}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Energie po vytopení místností</span>
              <span className={`stat-value ${result.tankSufficient ? 'ok' : 'warn'}`}>
                {result.energyAfterHeatingKwh} kWh
              </span>
            </div>
          </div>

          {!result.tankSufficient && (
            <p className="alert">Pozor: nádrž nemá dostatek energie pro vytopení všech místností.</p>
          )}

          <h2>Místnosti</h2>
          <table className="room-table">
            <thead>
              <tr>
                <th>Místnost</th>
                <th>Čas vytopení</th>
                <th>Energie potřebná</th>
              </tr>
            </thead>
            <tbody>
              {result.rooms.map(r => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{formatMinutes(r.timeToHeatMinutes)}</td>
                  <td>{r.energyNeededKwh} kWh</td>
                </tr>
              ))}
              <tr className="total-row">
                <td>Celkem</td>
                <td></td>
                <td>{result.totalRoomEnergyKwh} kWh</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
