import { useState, useEffect } from 'react';
import { getSettings, postSettings } from '../api/client';
import './Nastaveni.css';

const defaultRoom = { name: '', area: '', radiatorPower: '', targetTemp: '', currentTemp: '' };

export default function Nastaveni() {
  const [boiler, setBoiler] = useState({ boilerPower: '', tankVolume: '', outdoorTemp: '' });
  const [rooms, setRooms] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getSettings().then(res => {
      const s = res.data;
      setBoiler({
        boilerPower: s.boilerPower,
        tankVolume: s.tankVolume,
        outdoorTemp: s.outdoorTemp
      });
      setRooms(s.rooms);
    });
  }, []);

  function updateBoiler(field, val) {
    setBoiler(prev => ({ ...prev, [field]: val }));
  }

  function updateRoom(idx, field, val) {
    setRooms(prev => prev.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  }

  function addRoom() {
    setRooms(prev => [...prev, { ...defaultRoom, id: Date.now() }]);
  }

  function removeRoom(idx) {
    setRooms(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      await postSettings({
        boilerPower: parseFloat(boiler.boilerPower),
        tankVolume: parseFloat(boiler.tankVolume),
        outdoorTemp: parseFloat(boiler.outdoorTemp),
        rooms: rooms.map(r => ({
          id: r.id,
          name: r.name,
          area: parseFloat(r.area),
          radiatorPower: parseFloat(r.radiatorPower),
          targetTemp: parseFloat(r.targetTemp),
          currentTemp: parseFloat(r.currentTemp)
        }))
      });
      setMsg('Nastavení uloženo.');
    } catch {
      setMsg('Chyba při ukládání.');
    }
    setTimeout(() => setMsg(''), 3000);
  }

  return (
    <div className="page nastaveni">
      <h1>Nastavení</h1>
      <form onSubmit={handleSave}>
        <section className="card">
          <h2>Parametry kotle a nádrže</h2>
          <div className="fields-row">
            <label>
              Výkon kotle (kW)
              <input type="number" step="0.1" value={boiler.boilerPower}
                onChange={e => updateBoiler('boilerPower', e.target.value)} required />
            </label>
            <label>
              Objem nádrže (l)
              <input type="number" step="1" value={boiler.tankVolume}
                onChange={e => updateBoiler('tankVolume', e.target.value)} required />
            </label>
            <label>
              Venkovní teplota (°C)
              <input type="number" step="0.5" value={boiler.outdoorTemp}
                onChange={e => updateBoiler('outdoorTemp', e.target.value)} required />
            </label>
          </div>
        </section>

        <section className="card">
          <h2>Místnosti</h2>
          {rooms.map((room, idx) => (
            <div key={room.id ?? idx} className="room-row">
              <span className="room-num">{idx + 1}.</span>
              <label>
                Název
                <input type="text" value={room.name}
                  onChange={e => updateRoom(idx, 'name', e.target.value)} required />
              </label>
              <label>
                Plocha (m²)
                <input type="number" step="0.5" value={room.area}
                  onChange={e => updateRoom(idx, 'area', e.target.value)} required />
              </label>
              <label>
                Výkon radiátoru (W)
                <input type="number" step="50" value={room.radiatorPower}
                  onChange={e => updateRoom(idx, 'radiatorPower', e.target.value)} required />
              </label>
              <label>
                Cílová teplota (°C)
                <input type="number" step="0.5" value={room.targetTemp}
                  onChange={e => updateRoom(idx, 'targetTemp', e.target.value)} required />
              </label>
              <label>
                Aktuální teplota (°C)
                <input type="number" step="0.5" value={room.currentTemp}
                  onChange={e => updateRoom(idx, 'currentTemp', e.target.value)} required />
              </label>
              <button type="button" className="btn-remove" onClick={() => removeRoom(idx)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn-add" onClick={addRoom}>+ Přidat místnost</button>
        </section>

        <div className="form-footer">
          <button type="submit" className="btn-save">Uložit nastavení</button>
          {msg && <span className="msg">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
