# Heaven Cafe — React + Node.js + PostgreSQL

Full-stack restaurant ordering and management application. It preserves the core features and menu from the supplied PHP/MySQL project while moving to React, Express and PostgreSQL.

## Requirements
- Node.js 20+
- PostgreSQL 14+
- npm

## 1. Create the database
Create a PostgreSQL database named `heaven_cafe`. Example with psql:
```sql
CREATE DATABASE heaven_cafe;
```
Or create it in pgAdmin.

## 2. Configure the backend
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set your PostgreSQL username/password, a long random JWT secret, and the admin credentials.

Example:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/heaven_cafe
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ChangeThisAdminPassword123!
```
Never publish `.env` or use the example admin password in production.

## 3. Install and initialize
From the project root:
```bash
npm install
npm run install:all
```
Then initialize schema and seed the menu/admin:
```bash
cd server
npm run db:setup
```
This creates the seven core tables and inserts the 37 menu items extracted from your original `heaven_cafe` SQL dump. It also creates/updates the admin account from `.env`.

## 4. Run
From project root:
```bash
npm run dev
```
- React: http://localhost:5173
- API: http://localhost:5000/api/health

## Customer features
- Browse menu by category
- Register/login with phone number and password
- Cart and order placement (server calculates prices)
- View order history
- Upload payment proof (manual review; not an automatic payment gateway)
- Request reservations
- Send contact messages

## Admin
Open the Admin link in the website and sign in with `ADMIN_USERNAME` and `ADMIN_PASSWORD`.
Admin can manage menu items, orders/payment status, reservations and contact messages.

## Important production notes
- Use HTTPS and a strong `JWT_SECRET`.
- Set a real `CLIENT_URL`.
- Back up PostgreSQL.
- Configure an external object-storage service for uploaded images/payment proofs before deploying to a serverless host. This project stores uploads locally in `server/uploads`, suitable for local development or a persistent VPS disk.
- Payment screenshot upload is not payment processing. Confirm payments only after checking the actual bank/mobile-money transaction.
- The old PHP password hashes and existing customer/order/reservation records are not automatically migrated. Customers should register new accounts in this version. All 37 menu records and their descriptions/prices/categories are included. Original image files are copied into `client/public/legacy-images`; assign their paths to menu items in the admin panel if you want to use them.
- Do not expose admin routes without authentication. The API uses role-checked JWT auth.


## Food image assets

This version includes 37 generated menu photos in `server/uploads/menu-images`. Each menu item in `server/src/seed-menu.json` points to its corresponding image. After replacing an existing project with this version, run `cd server && npm run db:setup` to update the menu image paths in PostgreSQL.
