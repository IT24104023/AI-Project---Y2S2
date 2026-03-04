# Persistent## ☁️ Cloud Deployment (Production)

### Hybrid Strategy (Recommended)
Since GitHub Pages/Vercel are **static only**, they cannot run the Flask backend. Use this hybrid approach:

| Component | Recommended Host | Reason |
| :--- | :--- | :--- |
| **Backend API** | [Render](https://render.com/) | Supports Python/Flask & Background workers. |
| **Database** | [Neon](https://neon.tech/) | Cloud PostgreSQL (or Render MySQL). |
| **Frontend** | [Vercel](https://vercel.com/) / GH Pages | Built for static SPA hosting. |

### Steps to Deploy:
1. **Deploy Backend**: Link your repo to Render. It will automatically detect `render.yaml`.
2. **Deploy DB**: Use Neon for a free-tier PostgreSQL instance and update your `DATABASE_URL`.
3. **Deploy Frontend**:
   - For **Vercel**: Simply import the repo; it uses `vercel.json` automatically.
   - For **GitHub Pages**:
     - Use the `gh-pages` package: `npm install gh-pages --save-dev`.
     - Update `package.json` with a `"homepage"` field.
     - Ensure `vite.config.js` has `base: '/repo-name/'`.

This guide will help you deploy your full-stack Dental Diagnostics application using **Firebase** (Google) for hosting and storage, and **Neon DB** for a professional SQL database.

## Prerequisites
- A GitHub account.
- A [Firebase](https://console.firebase.google.com/) account (Google).
- A [Neon](https://neon.tech/) account (for the SQL database).
- A [Render](https://render.com/) account (for the Flask backend).

---

## Part 1: Database (Neon DB) - Persistent Data
Since this system uses SQL for complex relationships (appointments, records), we use Neon's serverless PostgreSQL (free tier).

1.  Create a project on [Neon.tech](https://neon.tech/).
2.  Copy your **Connection String**.
3.  Add it as `DATABASE_URL` in Render later.

---

## Part 2: Assets & Files (Firebase Storage)
Render's free tier deletes files on restart. We use Firebase to keep them permanent.

1.  Go to Firebase Console -> **Project Settings** -> **Service accounts**.
2.  Click **Generate new private key** (JSON).
3.  Go to **Storage** tab and click **Get Started**. Note your Bucket name (e.g. `your-app.appspot.com`).

---

## Part 3: Deploy Backend (Render)

1.  **New Web Service** -> Connect GitHub repo.
2.  **Root Directory**: `backend`.
3.  **Runtime**: Python 3.
4.  **Environment Variables**:
    *   `DATABASE_URL`: (Your Neon Connection String)
    *   `FIREBASE_SERVICE_ACCOUNT_JSON`: (Copy the JSON contents here or use a file path)
    *   `FIREBASE_STORAGE_BUCKET`: (Your bucket name)
    *   `SECRET_KEY`: (Random string)
    *   `JWT_SECRET_KEY`: (Random string)
5.  **Start Command**: `gunicorn app:app`

---

## Part 4: Deploy Frontend (Firebase Hosting)

1.  Build your frontend: `cd frontend; npm run build`.
2.  Install Firebase CLI: `npm install -g firebase-tools`.
3.  `firebase login` then `firebase init hosting`.
    *   What do you want to use as your public directory? `dist`
    *   Configure as a single-page app? `Yes`
4.  Deploy: `firebase deploy --only hosting`.

---

## Part 5: Component-Specific Databases
This system uses a **Hybrid Architecture**:
- **SQL (Neon)**: Component data (Appointments, Auth, Prescriptions).
- **NoSQL (Storage)**: Component assets (X-Rays, Profiles).
- **Hosting (Firebase)**: Component delivery.

Everything is completely free and won't reset on restarts!

