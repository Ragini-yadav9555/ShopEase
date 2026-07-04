# ShopEase — Full-Stack E-Commerce Application

A production-ready MERN stack e-commerce platform with full product management, cart, orders, authentication, and an admin dashboard.

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18 + Vite, Redux Toolkit, Tailwind CSS, Framer Motion |
| Backend   | Node.js, Express 5, MongoDB (Mongoose 9) |
| Auth      | JWT + bcryptjs, httpOnly cookies |
| Images    | Cloudinary |
| Search    | MongoDB `$regex` with synonym expansion |

---

## Features

- **Authentication** — Register, login, JWT sessions, password change
- **Products** — Browse, search (case-insensitive, partial, synonym-aware), filter by category & price, sort, paginate
- **Cart** — Add, update quantity (stock-validated), remove, clear
- **Orders** — Place from cart, order history, order details
- **Admin Panel** — Dashboard stats, full product CRUD, order management, user management
- **Dark / Light Mode** — Persisted in localStorage, smooth transitions
- **Responsive** — Mobile, tablet, desktop

---

## Project Structure

```
ShopEase/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── context/
│       ├── hooks/
│       └── services/
└── server/          # Express backend
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    ├── config/
    └── seed.js
```

---

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier works)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/shopease.git
cd shopease
```

### 2. Set up the backend

```bash
cd server
cp .env.example .env
# Fill in your values in .env
npm install
npm run dev        # starts on http://localhost:5000
```

### 3. Seed sample data

```bash
cd server
node seed.js           # add 41 products + admin user
# node seed.js --fresh  # wipe & re-seed
```

### 4. Set up the frontend

```bash
cd client
npm install
npm run dev        # starts on http://localhost:5173
```

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Set **Root Directory** to `server`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add all environment variables from `server/.env.example`

### Frontend → Vercel

1. Import the repo on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `client`
3. Set **Build Command**: `npm run build`
4. Set **Output Directory**: `dist`
5. Add environment variable:
   ```
   VITE_API_URL=https://your-render-backend-url.onrender.com
   ```

---

## Admin Access

After seeding, an admin account is created automatically:

| Field | Value |
|-------|-------|
| Email | admin@shopease.com |
| Password | Admin@123 |

---

## API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/products` | Public | List with search/filter/pagination |
| GET | `/api/products/featured` | Public | Featured products |
| GET | `/api/products/:id` | Public | Single product |
| POST | `/api/cart` | Private | Add to cart |
| PUT | `/api/cart/:itemId` | Private | Update quantity |
| DELETE | `/api/cart/:itemId` | Private | Remove item |
| POST | `/api/orders` | Private | Place order |
| GET | `/api/orders/my` | Private | User's orders |
| GET | `/api/admin/dashboard` | Admin | Analytics |
