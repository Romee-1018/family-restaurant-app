const express = require('express');
const cors = require('cors');
const { db, initDb } = require('./db');

initDb();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function normalizePhone(phone) {
  return String(phone || '').replace(/[\s-]/g, '').trim();
}

app.get('/api/health', (_req, res) => {
  const menuCount = db.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;
  res.json({ ok: true, service: 'family-restaurant-server', menuCount });
});

app.get('/api/home', (_req, res) => {
  const restaurant = db.prepare('SELECT * FROM restaurant_info WHERE id = 1').get();
  const featured = db.prepare('SELECT * FROM menu_items WHERE is_available = 1 AND is_popular = 1 ORDER BY id ASC').all();
  const offers = db.prepare('SELECT * FROM offers ORDER BY id ASC').all();
  const categories = db
    .prepare('SELECT DISTINCT category FROM menu_items WHERE is_available = 1 ORDER BY category ASC')
    .all()
    .map((row) => row.category);

  const timeSlots = db
    .prepare('SELECT label FROM time_slots ORDER BY sort_order ASC')
    .all()
    .map((row) => row.label);

  res.json({ restaurant, featured, offers, categories, timeSlots });
});

app.get('/api/menu', (req, res) => {
  const { category, q } = req.query;
  let sql = 'SELECT * FROM menu_items WHERE is_available = 1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (q && String(q).trim()) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
    const term = `%${String(q).trim().toLowerCase()}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY is_popular DESC, id ASC';
  const items = db.prepare(sql).all(...params);
  res.json({ items });
});

app.get('/api/menu/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
  if (!item) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  return res.json({ item });
});

app.get('/api/orders', (req, res) => {
  const phone = normalizePhone(req.query.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  const orders = db
    .prepare('SELECT * FROM orders WHERE customer_phone = ? ORDER BY id DESC')
    .all(phone)
    .map((order) => ({
      ...order,
      items: JSON.parse(order.items_json)
    }));

  const loyalty = db.prepare('SELECT * FROM loyalty_accounts WHERE phone = ?').get(phone) || {
    phone,
    customer_name: 'Guest',
    points: 0,
    visits_count: 0
  };

  return res.json({ orders, loyalty });
});

app.post('/api/orders', (req, res) => {
  const {
    customerName,
    customerPhone,
    orderType,
    tableSlot,
    guestsCount,
    items,
    promoCode,
    notes
  } = req.body || {};

  const cleanName = String(customerName || '').trim();
  const cleanPhone = normalizePhone(customerPhone);
  const allowedTypes = ['Dine-In Pre-Order', 'Takeaway', 'Delivery'];

  if (!cleanName || !cleanPhone) {
    return res.status(400).json({ error: 'Customer name and phone number are required.' });
  }
  if (!allowedTypes.includes(orderType)) {
    return res.status(400).json({ error: 'Invalid order type.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Please add at least one menu item.' });
  }
  if (orderType === 'Dine-In Pre-Order' && !String(tableSlot || '').trim()) {
    return res.status(400).json({ error: 'Please select a arrival/table time slot for Dine-In Pre-Order.' });
  }

  const getItemStmt = db.prepare('SELECT id, name, price FROM menu_items WHERE id = ? AND is_available = 1');
  const verifiedItems = [];
  let subtotal = 0;

  for (const entry of items) {
    const qty = Math.max(1, Math.min(20, Number(entry.quantity) || 1));
    const dbItem = getItemStmt.get(Number(entry.id));
    if (!dbItem) {
      return res.status(400).json({ error: `Invalid menu item ID: ${entry.id}` });
    }
    subtotal += dbItem.price * qty;
    verifiedItems.push({
      id: dbItem.id,
      name: dbItem.name,
      price: dbItem.price,
      quantity: qty
    });
  }

  let discount = 0;
  let appliedPromo = null;
  if (promoCode && String(promoCode).trim()) {
    const offer = db
      .prepare('SELECT * FROM offers WHERE UPPER(code) = ?')
      .get(String(promoCode).trim().toUpperCase());
    if (offer && subtotal >= offer.min_order) {
      discount = Math.round((subtotal * offer.discount_percent) / 100);
      appliedPromo = offer.code;
    }
  }

  const total = Math.max(0, subtotal - discount);
  const pointsEarned = Math.max(5, Math.floor(total / 50));
  const now = new Date().toISOString();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      customer_name, customer_phone, order_type, table_slot, guests_count,
      items_json, subtotal, discount, total, points_earned, status, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = insertOrder.run(
    cleanName,
    cleanPhone,
    orderType,
    tableSlot ? String(tableSlot).trim() : null,
    Number(guestsCount) || 1,
    JSON.stringify(verifiedItems),
    subtotal,
    discount,
    total,
    pointsEarned,
    orderType === 'Dine-In Pre-Order' ? 'Table & Kitchen Reserved' : 'Confirmed',
    notes ? String(notes).trim() : '',
    now
  );

  const existingLoyalty = db.prepare('SELECT * FROM loyalty_accounts WHERE phone = ?').get(cleanPhone);
  if (existingLoyalty) {
    db.prepare(`
      UPDATE loyalty_accounts
      SET customer_name = ?, points = points + ?, visits_count = visits_count + 1, updated_at = ?
      WHERE phone = ?
    `).run(cleanName, pointsEarned, now, cleanPhone);
  } else {
    db.prepare(`
      INSERT INTO loyalty_accounts (phone, customer_name, points, visits_count, updated_at)
      VALUES (?, ?, ?, 1, ?)
    `).run(cleanPhone, cleanName, pointsEarned, now);
  }

  const updatedLoyalty = db.prepare('SELECT * FROM loyalty_accounts WHERE phone = ?').get(cleanPhone);
  const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(result.lastInsertRowid));

  return res.status(201).json({
    order: {
      ...createdOrder,
      items: verifiedItems,
      appliedPromo
    },
    loyalty: updatedLoyalty
  });
});

app.get('/api/favorites', (req, res) => {
  const phone = normalizePhone(req.query.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  const items = db
    .prepare(`
      SELECT m.*
      FROM favorites f
      JOIN menu_items m ON m.id = f.menu_item_id
      WHERE f.phone = ?
      ORDER BY f.created_at DESC
    `)
    .all(phone);
  return res.json({ items, favoriteIds: items.map((i) => i.id) });
});

app.post('/api/favorites/toggle', (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const menuItemId = Number(req.body?.menuItemId);
  if (!phone || !menuItemId) {
    return res.status(400).json({ error: 'Phone and menuItemId are required' });
  }

  const existing = db
    .prepare('SELECT 1 FROM favorites WHERE phone = ? AND menu_item_id = ?')
    .get(phone, menuItemId);

  let isFavorite = false;
  if (existing) {
    db.prepare('DELETE FROM favorites WHERE phone = ? AND menu_item_id = ?').run(phone, menuItemId);
    isFavorite = false;
  } else {
    db.prepare('INSERT INTO favorites (phone, menu_item_id, created_at) VALUES (?, ?, ?)').run(
      phone,
      menuItemId,
      new Date().toISOString()
    );
    isFavorite = true;
  }

  const favoriteIds = db
    .prepare('SELECT menu_item_id FROM favorites WHERE phone = ?')
    .all(phone)
    .map((r) => r.menu_item_id);

  return res.json({ isFavorite, favoriteIds });
});

app.post('/api/inquiries', (req, res) => {
  const cleanName = String(req.body?.customerName || '').trim();
  const cleanPhone = normalizePhone(req.body?.customerPhone);
  const subject = String(req.body?.subject || '').trim() || 'General Inquiry';
  const message = String(req.body?.message || '').trim();

  if (!cleanName || !cleanPhone || !message) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }

  const result = db
    .prepare(
      'INSERT INTO inquiries (customer_name, customer_phone, subject, message, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(cleanName, cleanPhone, subject, message, new Date().toISOString());

  return res.status(201).json({
    inquiryId: Number(result.lastInsertRowid),
    message: 'Your inquiry has been saved. Our team will reach out shortly!'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Family Restaurant API running on http://localhost:${PORT}`);
});
