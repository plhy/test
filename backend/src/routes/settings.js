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
