const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = path.join(__dirname, 'family_kitchen.db');
const db = new DatabaseSync(DB_PATH);

function initDb() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS restaurant_info (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      hours TEXT NOT NULL,
      rating REAL NOT NULL,
      review_count INTEGER NOT NULL,
      estimated_wait_note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      prep_time_mins INTEGER NOT NULL,
      spice_level TEXT NOT NULL,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      image_key TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      discount_percent INTEGER NOT NULL,
      min_order INTEGER NOT NULL,
      valid_until TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS loyalty_accounts (
      phone TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      points INTEGER NOT NULL DEFAULT 0,
      visits_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      order_type TEXT NOT NULL,
      table_slot TEXT,
      guests_count INTEGER DEFAULT 1,
      items_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      points_earned INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      phone TEXT NOT NULL,
      menu_item_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (phone, menu_item_id),
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS time_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Add newer columns to databases created by an older version of this app
  const infoCols = db.prepare('PRAGMA table_info(restaurant_info)').all().map((c) => c.name);
  if (!infoCols.includes('whatsapp')) db.exec("ALTER TABLE restaurant_info ADD COLUMN whatsapp TEXT NOT NULL DEFAULT ''");
  if (!infoCols.includes('city')) db.exec("ALTER TABLE restaurant_info ADD COLUMN city TEXT NOT NULL DEFAULT ''");

  seedInitialData();
}

function seedInitialData() {
  const infoCount = db.prepare('SELECT COUNT(*) AS count FROM restaurant_info').get().count;
  if (infoCount === 0) {
    db.prepare(`
      INSERT INTO restaurant_info (id, name, tagline, address, phone, hours, rating, review_count, estimated_wait_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'Family Kitchen (Demo)',
      'Fresh Karahi, BBQ & Morning Paratha — Pre-Order to Skip the Wait',
      'Main Bazaar (sample address)',
      '+92 300 0000000',
      'Daily: 7:30 AM – 1:00 AM',
      4.5,
      100,
      'Pre-order your meal or reserve a family table ahead so food is ready when you arrive.'
    );
  }

  db.prepare(`
    UPDATE restaurant_info SET whatsapp = ?, city = ? WHERE id = 1 AND (whatsapp = '' OR city = '')
  `).run('923000000000', 'Sample City');

  const slotCount = db.prepare('SELECT COUNT(*) AS count FROM time_slots').get().count;
  if (slotCount === 0) {
    const insertSlot = db.prepare('INSERT INTO time_slots (label, sort_order) VALUES (?, ?)');
    [
      '7:30 AM', '8:00 AM', '8:30 AM', '12:00 PM', '1:00 PM', '1:30 PM',
      '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
      '9:00 PM', '9:30 PM', '10:00 PM'
    ].forEach((label, i) => insertSlot.run(label, i));
  }

  const menuCount = db.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;
  if (menuCount === 0) {
    const insertItem = db.prepare(`
      INSERT INTO menu_items (name, category, description, price, prep_time_mins, spice_level, is_popular, is_available, image_key)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    const seedMenu = [
      [
        'Mutton Shinwari Karahi (1 Kg)',
        'Karahi & Handi',
        'Tender local mutton cooked in fresh tomatoes, green chilies, and traditional rock salt with zero heavy oil.',
        3400,
        28,
        'Medium',
        1,
        'karahi'
      ],
      [
        'Chicken Makhni Karahi (Full)',
        'Karahi & Handi',
        'Rich butter-finished chicken karahi simmered with ginger juliennes, crushed coriander, and cream.',
        2150,
        22,
        'Mild',
        1,
        'karahi'
      ],
      [
        'Peshawari Chapli Kabab Platter',
        'BBQ & Grill',
        'Two crispy hand-pressed beef chapli kababs served with hot naan, mint chutney, and fresh salad.',
        850,
        15,
        'Medium',
        1,
        'bbq'
      ],
      [
        'Chicken Malai Boti (12 Pcs)',
        'BBQ & Grill',
        'Charcoal-grilled boneless chicken cubes marinated in yogurt, cream, and mild aromatic spices.',
        1100,
        18,
        'Mild',
        0,
        'bbq'
      ],
      [
        'Seekh Kabab Family Platter',
        'BBQ & Grill',
        'Six juicy minced beef & chicken seekh kababs straight from the charcoal grill with raita and 3 naan.',
        1450,
        18,
        'Spicy',
        0,
        'bbq'
      ],
      [
        'Crispy Lachha Paratha & Omelette',
        'Breakfast',
        'Flaky golden paratha paired with a spiced desi omelette — pre-order so you never wait 40 minutes at breakfast!',
        350,
        12,
        'Mild',
        1,
        'breakfast'
      ],
      [
        'Halwa Puri Nashta Combo',
        'Breakfast',
        'Two hot puris, chana masala, aloo bhaji, and sweet suji halwa served fresh every morning.',
        420,
        10,
        'Mild',
        0,
        'breakfast'
      ],
      [
        'Family Crunch Zinger Burger',
        'Fast Food',
        'Crispy fried chicken fillet with cheddar cheese, iceberg lettuce, garlic mayo, and seasoned fries.',
        650,
        14,
        'Medium',
        1,
        'fastfood'
      ],
      [
        'Grilled Chicken Club Sandwich',
        'Fast Food',
        'Triple-decker toasted sandwich layered with smoky grilled chicken, egg, cheese, and fries.',
        580,
        12,
        'Mild',
        0,
        'fastfood'
      ],
      [
        'Kashmiri Pink Chai (Pot for 4)',
        'Drinks & Chai',
        'Slow-brewed cardamom pink tea topped with crushed pistachios and almonds.',
        480,
        10,
        'None',
        1,
        'chai'
      ],
      [
        'Fresh Mint Margarita',
        'Drinks & Chai',
        'Chilled sparkling mint-lime cooler blended with crushed ice — refreshing after a long drive.',
        260,
        5,
        'None',
        0,
        'drink'
      ]
    ];

    for (const item of seedMenu) {
      insertItem.run(...item);
    }
  }

  const offerCount = db.prepare('SELECT COUNT(*) AS count FROM offers').get().count;
  if (offerCount === 0) {
    const insertOffer = db.prepare(`
      INSERT INTO offers (title, subtitle, code, discount_percent, min_order, valid_until)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertOffer.run('Pre-Order Express 10% Off', 'Book your family table or takeaway ahead and save 10%', 'SKIPWAIT10', 10, 1000, '31 Dec 2026');
    insertOffer.run('Morning Paratha Deal', '15% off breakfast orders between 7:30 AM and 11:00 AM', 'MORNING15', 15, 500, '31 Dec 2026');
  }

  // Seed one demo returning customer so order history & loyalty screen shows realistic data immediately
  const samplePhone = '03001234567';
  const existingAccount = db.prepare('SELECT phone FROM loyalty_accounts WHERE phone = ?').get(samplePhone);
  if (!existingAccount) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO loyalty_accounts (phone, customer_name, points, visits_count, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(samplePhone, 'Hamza Khan', 85, 2, now);

    db.prepare(`
      INSERT INTO orders (
        customer_name, customer_phone, order_type, table_slot, guests_count,
        items_json, subtotal, discount, total, points_earned, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Hamza Khan',
      samplePhone,
      'Dine-In Pre-Order',
      '8:00 PM Today',
      4,
      JSON.stringify([
        { id: 1, name: 'Mutton Shinwari Karahi (1 Kg)', price: 3400, quantity: 1 },
        { id: 10, name: 'Kashmiri Pink Chai (Pot for 4)', price: 480, quantity: 1 }
      ]),
      3880,
      388,
      3492,
      70,
      'Completed',
      'Family hall corner table please',
      now
    );

    db.prepare(`
      INSERT OR IGNORE INTO favorites (phone, menu_item_id, created_at) VALUES (?, ?, ?)
    `).run(samplePhone, 1, now);
    db.prepare(`
      INSERT OR IGNORE INTO favorites (phone, menu_item_id, created_at) VALUES (?, ?, ?)
    `).run(samplePhone, 6, now);
  }
}

module.exports = {
  db,
  initDb
};
