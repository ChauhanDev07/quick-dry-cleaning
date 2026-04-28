const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const auth = require('../middleware/auth');

// Generate order number
function generateOrderNumber() {
  const date = new Date();
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = String(date.getFullYear()).slice(2);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `QDC${d}${m}${y}-${rand}`;
}

// POST /api/orders - Create order (public)
router.post('/', async (req, res) => {
  const { customer_name, phone, email, address, garments, notes } = req.body;

  if (!customer_name || !phone || !garments || garments.length === 0)
    return res.status(400).json({ success: false, message: 'customer_name, phone, and garments are required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const orderId = uuidv4();
    const orderNumber = generateOrderNumber();

    // Calculate total
    let totalAmount = 0;
    for (const g of garments) {
      if (!g.garment_type || !g.quantity || !g.price_per_item)
        throw new Error('Each garment needs garment_type, quantity, price_per_item');
      totalAmount += g.quantity * g.price_per_item;
    }

    // Estimated delivery: 3 days from now
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

    await conn.query(
      `INSERT INTO orders (id, order_number, customer_name, phone, email, address, total_amount, notes, estimated_delivery)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, orderNumber, customer_name, phone, email || null, address || null, totalAmount, notes || null, estimatedDelivery]
    );

    for (const g of garments) {
      const subtotal = g.quantity * g.price_per_item;
      await conn.query(
        `INSERT INTO order_items (order_id, garment_type, quantity, price_per_item, subtotal) VALUES (?, ?, ?, ?, ?)`,
        [orderId, g.garment_type, g.quantity, g.price_per_item, subtotal]
      );
    }

    await conn.query(
      `INSERT INTO status_history (order_id, old_status, new_status) VALUES (?, NULL, 'RECEIVED')`,
      [orderId]
    );

    await conn.commit();
    conn.release();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order_id: orderId, order_number: orderNumber, total_amount: totalAmount, estimated_delivery: estimatedDelivery }
    });
  } catch (err) {
    await conn.rollback();
    conn.release();
    console.error(err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
});

// GET /api/orders - List all orders (admin)
router.get('/', auth, async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let where = '1=1';
  const params = [];

  if (status) { where += ' AND o.status = ?'; params.push(status); }
  if (search) {
    where += ' AND (o.customer_name LIKE ? OR o.phone LIKE ? OR o.order_number LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  try {
    const [orders] = await db.query(
      `SELECT o.*, GROUP_CONCAT(CONCAT(oi.garment_type,'×',oi.quantity) SEPARATOR ', ') as garments_summary
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE ${where}
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM orders o WHERE ${where}`, params
    );

    res.json({ success: true, data: orders, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders/:id - Get single order with items
router.get('/:id', async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ? OR order_number = ?', [req.params.id, req.params.id]);
    if (orders.length === 0)
      return res.status(404).json({ success: false, message: 'Order not found' });

    const order = orders[0];
    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    const [history] = await db.query('SELECT * FROM status_history WHERE order_id = ? ORDER BY changed_at ASC', [order.id]);

    res.json({ success: true, data: { ...order, items, history } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/orders/:id/status - Update status (admin)
router.patch('/:id/status', auth, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];

  if (!validStatuses.includes(status))
    return res.status(400).json({ success: false, message: 'Invalid status. Must be one of: ' + validStatuses.join(', ') });

  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0)
      return res.status(404).json({ success: false, message: 'Order not found' });

    const oldStatus = orders[0].status;
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    await db.query(
      'INSERT INTO status_history (order_id, old_status, new_status) VALUES (?, ?, ?)',
      [req.params.id, oldStatus, status]
    );

    res.json({ success: true, message: `Status updated to ${status}`, data: { order_id: req.params.id, old_status: oldStatus, new_status: status } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/orders/:id (admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
