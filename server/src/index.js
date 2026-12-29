require('dotenv').config();
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');
const { initStore, getMode } = require('./store');

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);
app.get('/', (req, res) => res.json({ name: 'VEGAM API', docs: 'See README.md', health: '/api/health' }));
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

initStore().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] VEGAM API running on http://localhost:${PORT} (database: ${getMode()})`);
  });
});
