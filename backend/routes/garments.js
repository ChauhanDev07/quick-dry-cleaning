const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/garments - Get all garment prices (public)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM garment_prices WHERE is_active = TRUE ORDER BY garment_type');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/garments - Add new garment price (admin)
router.post('/', auth, async (req, res) => {
  const { garment_type, price } = req.body;
  if (!garment_type || !price)
    return res.status(400).json({ success: false, message: 'garment_type and price required' });

  try {
    await db.query('INSERT INTO garment_prices (garment_type, price) VALUES (?, ?) ON DUPLICATE KEY UPDATE price = ?, is_active = TRUE', [garment_type, price, price]);
    res.json({ success: true, message: 'Garment price saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/garments/:id - Update price (admin)
router.put('/:id', auth, async (req, res) => {
  const { price } = req.body;
  try {
    await db.query('UPDATE garment_prices SET price = ? WHERE id = ?', [price, req.params.id]);
    res.json({ success: true, message: 'Price updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
