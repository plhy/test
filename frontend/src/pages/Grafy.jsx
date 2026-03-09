import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { getHistory } from '../api/client';

function formatTimestamp(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export default function Grafy() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getHistory()
      .then(res => setHistory(res.data.map(r => ({
        ...r,
        time: formatTimestamp(r.timestamp)
      }))))
      .catch(() => setError('Chyba při načítání dat.'))
      .finally(() => setLoading(false));
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (loading) return <div className="card"><p style={{color:'#94a3b8'}}>Načítání...</p></div>;

  return (
    <div className="page grafy">
      <h1>Grafy</h1>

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
