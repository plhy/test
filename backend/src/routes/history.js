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
