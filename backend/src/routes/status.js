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
