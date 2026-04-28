require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/garments', require('./routes/garments'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Quick Dry Cleaning API is running', version: '1.0.0' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   Quick Dry Cleaning API Server      ║
  ║   Running on http://localhost:${PORT}  ║
  ╚══════════════════════════════════════╝
  `);
});
