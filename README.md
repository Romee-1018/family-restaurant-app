# Family Restaurant (name withheld) — Demo App (Assignment 3)
**Course:** Mobile Application Development · Abasyn University Islamabad Campus (AUIC)  
**Instructor:** Dr. Sadaf Tanvir · **Student:** Roman Uddin (Roll No. 7994)  
**Business:** Family Restaurant (name withheld) (location withheld)  
**Play Store App:** ❌ None — this app fills that gap

> **Note on the business name:** I messaged the restaurant owner on 1 December 2026 and have not received written permission, so the business name, address, phone numbers and rating are replaced with placeholders.

---

## 📱 App Features (Part B)

| Screen | What it does |
|---|---|
| **Home** | Live data from server: restaurant info, featured dishes, special offers, quick categories |
| **Menu** | Full menu from DB with search & category filter, favourite toggle, prep time & spice level |
| **Details** | Per-dish detail page, quantity stepper, add to cart, save to favourites |
| **Order & Booking** | Pre-order form (Dine-In / Takeaway / Delivery), time slot picker, promo code, cart management |
| **My Account** | Order history from DB, Loyalty Points tracker with tier system, Saved Favourites grid |
| **Info / Contact** | Restaurant info, Call & WhatsApp buttons, Inquiry form (saves to DB) |

### ✅ Assignment Requirements Met
- **Data from server & database** — All screens pull live data from Express + SQLite backend: restaurant info, menu, offers, promo codes, time slots, contact numbers, orders, loyalty and favourites (no hard-coded data in the app)
- **Customer action** — Dine-In Pre-Order, Takeaway, and Delivery order placement (saves to DB, promo codes applied server-side)
- **Return-customer feature** — Order History, Loyalty Points with tier system, and Saved Favourites (all stored in DB, persisted across sessions)
- **Placeholder images** — `PlaceholderDishVisual` component shows themed colored cards with emoji (zero real photos / logo used)
- **Not uploaded to Play Store** ✓

---

## 🗂 Project Structure

```
family-restaurant-app/
├── server/                  ← Node.js + Express + SQLite backend
│   ├── server.js            ← Express API (7 endpoints)
│   ├── db.js                ← SQLite schema + seed data
│   ├── package.json
│   └── family_kitchen.db         ← Auto-created SQLite database
│
└── app/                     ← Expo (React Native) frontend
    ├── App.js               ← Root: AppProvider + tab navigation
    ├── app.json
    ├── src/
    │   ├── api/client.js    ← All API calls (fetch wrapper)
    │   ├── context/
    │   │   └── AppContext.js ← Global state: cart, auth, home data, favourites
    │   ├── components/
    │   │   └── PlaceholderDishVisual.js ← Assignment-compliant placeholder images
    │   └── screens/
    │       ├── HomeScreen.js
    │       ├── MenuScreen.js
    │       ├── DetailsScreen.js
    │       ├── OrderScreen.js
    │       ├── ProfileScreen.js
    │       └── ContactScreen.js
    └── package.json
```

---

## 🚀 How to Run

> Needs **Node.js 22.5 or newer** (the server uses the built-in `node:sqlite`).
> To open in **VS Code**: File → Open Folder → choose `family-restaurant-app`. Use two terminals (Terminal → New Terminal): one for `server`, one for `app`.

### Step 1 — Start the Backend Server

```bash
cd "family-restaurant-app/server"
npm install
node server.js
# Server starts at http://localhost:4000
```

**Server API Endpoints:**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/home` | Restaurant info + featured items + offers + time slots |
| GET | `/api/menu?category=&q=` | Full menu with search & filter |
| GET | `/api/menu/:id` | Single dish details |
| POST | `/api/orders` | Place a new order (saves to DB, updates loyalty) |
| GET | `/api/orders?phone=` | Customer's order history + loyalty account |
| GET | `/api/favorites?phone=` | Customer's saved favourites |
| POST | `/api/favorites/toggle` | Add/remove a favourite |
| POST | `/api/inquiries` | Send a message to restaurant |

### Step 2 — Start the Expo App

```bash
cd "family-restaurant-app/app"
npm install   # if not already done
npx expo start
```

Then scan the QR code with **Expo Go** on your Android phone.

> **Important:** If running on a physical device, go to **Info tab → Developer: Server URL** and change the IP from `localhost` to your PC's LAN IP (e.g. `http://192.168.1.X:4000`).

### Demo Login (pre-seeded returning customer)
- **Phone:** `03001234567`
- **Name:** `Hamza Khan`
- Has 85 loyalty points, 1 past order, and 2 saved favourites ready to show

---

## 📸 Screenshots

| Home | Menu | Details |
|---|---|---|
| <img src="screenshots/1-home.png" width="220"> | <img src="screenshots/2-menu.png" width="220"> | <img src="screenshots/3-details.png" width="220"> |

| Order & Booking | My Account | Loyalty Points | Info / Contact |
|---|---|---|---|
| <img src="screenshots/4-order.png" width="200"> | <img src="screenshots/5-account.png" width="200"> | <img src="screenshots/5b-loyalty.png" width="200"> | <img src="screenshots/6-info.png" width="200"> |

---

## 🛠 Tech Stack
- **Frontend:** Expo SDK 58, React Native 0.88, React 19 (zero third-party UI libraries)
- **Backend:** Node.js 26, Express 4, CORS
- **Database:** SQLite (via built-in `node:sqlite` — no extra install needed)
- **State Management:** React Context API
- **Navigation:** Custom tab bar (no React Navigation dependency)

---

## ⚠️ Assignment Compliance Notes
1. **Placeholder images only** — `PlaceholderDishVisual` uses colored View + emoji, no real restaurant photos
2. **Demo branding** — App name shown as *"Family Restaurant (name withheld) (Demo)"* and *"Demo App"* tag visible on home screen
3. **Not on Play Store** — This APK/Expo app is only for class demonstration
4. **New pinned GitHub repo** — *[FILL: your GitHub repo link]*
5. **Expo link / APK for the teacher** — *[FILL: Expo link or APK link]*

> This is a student demo made for a class assignment. It is not an official app of the restaurant and is not published on any app store. All images are placeholders.
