# Secure Multi-Tenant SaaS Platform (React + Node/Express + MongoDB + Passport + OpenAI/Claude + AWS S3)

A **multi-tenant** SaaS starter where each organization (tenant) has:

- **Isolated data** (tenant-scoped documents in MongoDB)
- **Admin/User roles per tenant** using **JWT** (Passport.js)
- **Custom branding** (logo + primary color theme) applied dynamically in React UI
- **AI-powered weekly insights** generated from usage logs (OpenAI **and** Claude supported)

> Local development runs without Docker. Kubernetes YAML is included as requested (for later deployments).

---

## 1) What you’ll build

### Tenancy

Tenants are identified by:

- `x-tenant-id` header (recommended for local dev), OR
- **subdomain** (e.g., `acme.localhost`) if you configure hosts file.

### Modules

- **Auth**: register/login (per tenant), roles: `admin`, `user`, `viewer`
- **Branding**: upload logo to **AWS S3**, set primary/secondary colors with dynamic theming
- **Usage Logs**: API + UI events stored with discriminators (API calls, page views)
- **AI Insights**: automated weekly reports with metrics analysis (OpenAI/Claude)
- **Dashboard**: real-time metrics, charts, and tenant-specific analytics
- **Multi-tenant Security**: JWT with tenant claims, data isolation

### Enhanced Features

- **Dark/Light Mode**: User preference with localStorage persistence
- **Modern UI**: Glassmorphism effects, gradients, improved typography
- **Comprehensive Analytics**: Error rates, latency monitoring, user activity
- **Automated Insights**: AI-generated reports with actionable recommendations
- **Performance Optimized**: MongoDB indexes, TTL cleanup, validation rules

---

## 2) Folder structure

```
secure-multitenant-saas/
  backend/        # Node.js + Express + MongoDB + Passport + AI + S3
  frontend/       # React (Vite) + MUI + Context API + Recharts
  k8s/            # Kubernetes YAML (no Docker instructions)
```

---

## 3) Prerequisites (Windows)

1. **Node.js 18+** (LTS recommended)
2. **MongoDB** (local Community Server) OR MongoDB Atlas (free tier OK)
3. (Optional) **AWS S3** bucket + credentials (for logo uploads)
4. (Optional) OpenAI API key (required for OpenAI insights) OR Claude key (Anthropic)

---

## 4) Run from scratch (Local Dev, no Docker)

### 4.1 Start MongoDB

If using local MongoDB, ensure it runs on:

- `mongodb://127.0.0.1:27017/saas_mt`

If using Atlas, copy your connection string.

### 4.2 MongoDB Setup (Recommended)

Before running the seed script, set up your MongoDB database with optimized indexes and validation:

```bash
# Connect to MongoDB (replace with your connection details)
mongosh "mongodb://127.0.0.1:27017/saas-mt"

# Run the setup script
load("mongodb-setup.js")
```

This creates:

- **Performance indexes** for fast queries
- **Data validation rules** for data integrity
- **TTL index** for automatic log cleanup (90 days)
- **Analytics views** for tenant statistics
- **Capped collections** option for high-volume logs

### 4.3 Backend setup

```bash
cd backend
copy .env.example .env
npm install
npm run seed  # Seeds 4 tenants + 1000+ usage logs + 32 insights
npm run dev
```

Backend runs at: `http://localhost:8080`

### 4.3 Frontend setup

Open a second terminal:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 5) Try the sample tenants

This project seeds **four demo tenants** with comprehensive test data. All tenants use the **same login credentials** for easy testing:

**Universal Credentials:**

- **Admin**: `admin@saas.com` / `Admin@123`
- **User**: `user@saas.com` / `User@123`

1. **Acme Analytics**

- tenantId: `acme`
- Header: `x-tenant-id: acme`

2. **Globex Cloud**

- tenantId: `globex`
- Header: `x-tenant-id: globex`

3. **TechCorp Solutions**

- tenantId: `techcorp`
- Header: `x-tenant-id: techcorp`

4. **Innovate Labs**

- tenantId: `innovate`
- Header: `x-tenant-id: innovate`

### Sample Data Included

- **1000+ usage logs** across all tenants (API calls, page views)
- **32 AI-generated insights** (8 weeks × 4 tenants)
- **Realistic metrics**: error rates, latency, user activity
- **Branding assets**: logos and custom colors per tenant

In the UI:

- Choose tenant on the landing screen
- Login as admin or user
- View **Dashboard** with real metrics and charts
- Check **Insights** for AI-generated weekly reports
- Go to **Admin → Branding** to update color + upload logo

---

## 6) Enable OpenAI / Claude insights

### Backend `.env`

Set one provider:

- OpenAI:

  - `AI_PROVIDER=openai`
  - `OPENAI_API_KEY=...`

- Claude (Anthropic):
  - `AI_PROVIDER=claude`
  - `ANTHROPIC_API_KEY=...`

Then in UI (Admin → Insights), click **Generate Weekly Insights**.

---

## 7) S3 logo uploads

If you **don’t** configure S3, uploads will fall back to local filesystem (`backend/uploads/`).

To enable S3, set in `backend/.env`:

- `S3_BUCKET=...`
- `AWS_REGION=...`
- `AWS_ACCESS_KEY_ID=...`
- `AWS_SECRET_ACCESS_KEY=...`

---

## 8) Kubernetes YAML (deliverable)

See `k8s/`. You’ll need to build/push images separately when you deploy.
Local dev **does not** require Kubernetes.

---

## 9) Common issues

- **CORS**: Frontend dev server proxies `/api` to backend. Ensure backend is running.
- **Tenant missing**: Always provide `x-tenant-id` header in API calls. UI does this automatically after you pick tenant.
- **Mongo connection**: update `MONGODB_URI` in backend `.env`.

---

## 10) Commands

Backend

- `npm run dev` – nodemon server with hot reload
- `npm run seed` – create 4 demo tenants + 1000+ usage logs + 32 AI insights
- `npm run insights:weekly` – generate insights for all tenants (manual run)

Frontend

- `npm run dev` – vite dev server with hot reload
- `npm run build` – production build

MongoDB

- Run `mongodb-setup.js` in mongosh for optimized database setup

---

## License

MIT
