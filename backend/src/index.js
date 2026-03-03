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

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend běží na http://localhost:${PORT}`);
});
