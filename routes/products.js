const express = require('express');
const db = require('../config/db');

const router = express.Router();

// List products (with optional category filter and search)
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let query = 'SELECT * FROM products';
  const params = [];
  const conditions = [];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (search) {
    conditions.push('(name LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (conditions.length) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  const products = db.prepare(query).all(...params);
  res.json(products);
});

// Get distinct categories
router.get('/categories', (req, res) => {
  const cats = db.prepare('SELECT DISTINCT category FROM products').all();
  res.json(cats.map(c => c.category));
});

// Get single product
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

module.exports = router;
