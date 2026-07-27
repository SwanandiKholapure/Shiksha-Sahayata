# Deploy: Vercel (frontend) + Render (backend)

This project is split for deployment:
- **Vercel** serves the React frontend
- **Render** serves the Express API

## Why you saw a JSON error

When the frontend called `/api/...` on Vercel, Vercel returned HTML (`index.html`) instead of JSON. The app now uses `VITE_API_URL` to call your Render backend directly.

---

## 1. Deploy backend on Render

1. Create a new **Web Service** on [Render](https://render.com) from this repo.
2. Use these settings:

| Setting | Value |
|---------|-------|
| **Build Command** | `npm install && npm run build:backend` |
| **Start Command** | `npm run start:backend` |
| **Root Directory** | (leave blank) |

3. Add environment variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `API_ONLY` | `true` |
| `FRONTEND_URL` | Your Vercel URL, e.g. `https://your-app.vercel.app` |

4. Deploy and copy your Render URL, e.g. `https://shiksha-sahayata-api.onrender.com`
5. Test: open `https://YOUR-RENDER-URL.onrender.com/api/health` — you should see JSON like `{"status":"ok",...}`

Optional MySQL vars: `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`

---

## 2. Deploy frontend on Vercel

1. Import this repo on [Vercel](https://vercel.com).
2. Use these settings:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Vite |
| **Build Command** | `npm run build:frontend` |
| **Output Directory** | `dist` |

3. Add environment variable:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | Your Render URL, e.g. `https://shiksha-sahayata-api.onrender.com` |

No trailing slash on `VITE_API_URL`.

4. Deploy.

---

## 3. Connect them

1. Set `FRONTEND_URL` on Render to your exact Vercel URL.
2. Set `VITE_API_URL` on Vercel to your exact Render URL.
3. Redeploy both after changing env vars (Vercel bakes `VITE_*` at build time).

---

## Local development

```bash
npm install
npm run dev
```

Runs frontend + backend together on `http://localhost:3000`. No `VITE_API_URL` needed locally.

---

## Demo login credentials

| Role | Email / Username | Password |
|------|------------------|----------|
| Student | aarav.sharma@gmail.com | aarav123 |
| Sponsor | rajesh@gmail.com | rajesh123 |
| Admin | admin | admin123 |
