const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/dashboard - Admin dashboard stats
router.get('/', auth, async (req, res) => {
  try {
    const [[totals]] = await db.query(`
      SELECT
        COUNT(*) as total_orders,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN status = 'RECEIVED' THEN 1 ELSE 0 END), 0) as received,
        COALESCE(SUM(CASE WHEN status = 'PROCESSING' THEN 1 ELSE 0 END), 0) as processing,
        COALESCE(SUM(CASE WHEN status = 'READY' THEN 1 ELSE 0 END), 0) as ready,
        COALESCE(SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END), 0) as delivered
      FROM orders
    `);

    const [todayOrders] = await db.query(`
      SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
      FROM orders WHERE DATE(created_at) = CURDATE()
    `);

    const [recentOrders] = await db.query(`
      SELECT id, order_number, customer_name, phone, status, total_amount, created_at
      FROM orders ORDER BY created_at DESC LIMIT 5
    `);

    const [topGarments] = await db.query(`
      SELECT garment_type, SUM(quantity) as total_qty, SUM(subtotal) as total_revenue
      FROM order_items GROUP BY garment_type ORDER BY total_qty DESC LIMIT 5
    `);

    const [weeklyRevenue] = await db.query(`
      SELECT DATE(created_at) as date, COUNT(*) as orders, SUM(total_amount) as revenue
      FROM orders
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    res.json({
      success: true,
      data: {
        overview: {
          total_orders: totals.total_orders,
          total_revenue: parseFloat(totals.total_revenue),
          orders_by_status: {
            RECEIVED: totals.received,
            PROCESSING: totals.processing,
            READY: totals.ready,
            DELIVERED: totals.delivered
          }
        },
        today: { orders: todayOrders[0].count, revenue: parseFloat(todayOrders[0].revenue) },
        recent_orders: recentOrders,
        top_garments: topGarments,
        weekly_revenue: weeklyRevenue
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
