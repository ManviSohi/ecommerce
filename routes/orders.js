const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Place an order (checkout)
router.post('/', requireAuth, (req, res) => {
  const { items, shippingAddress } = req.body;
  // items: [{ productId, quantity }, ...]

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  if (!shippingAddress) {
    return res.status(400).json({ error: 'Shipping address is required' });
  }

  const getProduct = db.prepare('SELECT * FROM products WHERE id = ?');
  const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
  const insertOrder = db.prepare('INSERT INTO orders (user_id, total, shipping_address) VALUES (?, ?, ?)');
  const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');

  try {
    const result = db.transaction(() => {
      let total = 0;
      const validatedItems = [];

      for (const item of items) {
        const product = getProduct.get(item.productId);
        if (!product) throw new Error(`Product ${item.productId} not found`);
        if (item.quantity < 1) throw new Error('Quantity must be at least 1');
        if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

        total += product.price * item.quantity;
        validatedItems.push({ product, quantity: item.quantity });
      }

      const orderResult = insertOrder.run(req.user.id, total, shippingAddress);
      const orderId = orderResult.lastInsertRowid;

      for (const { product, quantity } of validatedItems) {
        insertItem.run(orderId, product.id, quantity, product.price);
        updateStock.run(quantity, product.id);
      }

      return { orderId, total };
    })();

    res.status(201).json({ orderId: result.orderId, total: result.total, status: 'pending' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get order history for logged-in user
router.get('/', requireAuth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  const getItems = db.prepare(`
    SELECT oi.*, p.name, p.image FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `);
  const result = orders.map(order => ({
    ...order,
    items: getItems.all(order.id)
  }));
  res.json(result);
});

// Get single order
router.get('/:id', requireAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const items = db.prepare(`
    SELECT oi.*, p.name, p.image FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `).all(order.id);

  res.json({ ...order, items });
});

module.exports = router;
