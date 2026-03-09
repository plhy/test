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
