const db = require('./db');

const products = [
  { name: 'Wireless Headphones', description: 'Over-ear Bluetooth headphones with noise cancellation and 30-hour battery life.', price: 59.99, image: 'https://picsum.photos/seed/headphones/400/300', category: 'Electronics', stock: 50 },
  { name: 'Smart Watch', description: 'Fitness tracker with heart rate monitor, GPS, and 7-day battery life.', price: 89.99, image: 'https://picsum.photos/seed/watch/400/300', category: 'Electronics', stock: 30 },
  { name: 'Running Shoes', description: 'Lightweight breathable running shoes with cushioned sole for all-day comfort.', price: 45.5, image: 'https://picsum.photos/seed/shoes/400/300', category: 'Footwear', stock: 80 },
  { name: 'Backpack', description: 'Durable 30L backpack with laptop compartment and water-resistant fabric.', price: 34.99, image: 'https://picsum.photos/seed/backpack/400/300', category: 'Accessories', stock: 60 },
  { name: 'Coffee Maker', description: 'Programmable drip coffee maker with 12-cup capacity and auto shut-off.', price: 39.99, image: 'https://picsum.photos/seed/coffee/400/300', category: 'Home', stock: 25 },
  { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness and USB charging port.', price: 19.99, image: 'https://picsum.photos/seed/lamp/400/300', category: 'Home', stock: 100 },
  { name: 'Yoga Mat', description: 'Non-slip eco-friendly yoga mat, 6mm thick, with carrying strap.', price: 24.99, image: 'https://picsum.photos/seed/yoga/400/300', category: 'Fitness', stock: 70 },
  { name: 'Bluetooth Speaker', description: 'Portable waterproof speaker with rich bass and 12-hour playtime.', price: 29.99, image: 'https://picsum.photos/seed/speaker/400/300', category: 'Electronics', stock: 45 },
];

const insert = db.prepare(`INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)`);

const existing = db.prepare('SELECT COUNT(*) AS c FROM products').get();
if (existing.c === 0) {
  const insertMany = db.transaction((items) => {
    for (const p of items) insert.run(p.name, p.description, p.price, p.image, p.category, p.stock);
  });
  insertMany(products);
  console.log(`Seeded ${products.length} products.`);
} else {
  console.log('Products already exist, skipping seed.');
}
