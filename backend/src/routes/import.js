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
      const content = fs.readFileSync(filePath, 'utf-8');
      records = JSON.parse(content);
    } else if (originalName.endsWith('.csv')) {
      // Očekávaný formát: timestamp,tankTemp,room1Temp,room2Temp,outdoorTemp
      const content = fs.readFileSync(filePath, 'utf-8');
      records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        cast: true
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
