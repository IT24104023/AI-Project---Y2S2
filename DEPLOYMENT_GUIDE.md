# Deployment Guide

This guide will help you deploy your full-stack Dental Diagnostics application. We will deploy the **Backend** to **Render** and the **Frontend** to **Vercel**.

## Prerequisites
- A GitHub account.
- Push your `d:\AI Project - Y2S2` code to a new GitHub repository.
- Accounts on [Render.com](https://render.com) and [Vercel.com](https://vercel.com).

---

## Part 1: Deploy Backend (Render)

1.  **Go to Render Dashboard** -> New + -> **Web Service**.
2.  **Connect your GitHub repo**.
3.  **Configure the Service**:
    *   **Name**: `dental-api` (or similar)
    *   **Root Directory**: `backend` (Important! This tells Render to look in the backend folder).
    *   **Runtime**: Python 3
    *   **Build Command**: `pip install -r requirements.txt`
    *   **Start Command**: `gunicorn app:app`
    *   **Free Instance Type**: Select Free.
4.  **Environment Variables** (Scroll down to "Environment Variables"):
    *   `PYTHON_VERSION`: `3.9.0` (or similar)
    *   `SECRET_KEY`: (Generate a random string)
    *   `JWT_SECRET_KEY`: (Generate a random string)
    *   `FLASK_ENV`: `production`

5.  **Database (PostgreSQL)**:
    *   In a new tab, go to Render Dashboard -> New + -> **PostgreSQL**.
    *   Name it `dental-db`.
    *   Create it (Free Tier).
    *   Copy the **Internal Database URL** (looks like `postgres://...`).
    *   Go back to your Web Service -> Environment Variables.
    *   Add `DATABASE_URL` and paste the Internal Database URL.

6.  **Deploy**: Click "Create Web Service".
    *   Wait for deployment to finish.
    *   **Copy your Backend URL** (e.g., `https://dental-api.onrender.com`).

---

## Part 2: Deploy Frontend (Vercel)

1.  **Go to Vercel Dashboard** -> **Add New...** -> **Project**.
2.  **Import your GitHub repo**.
3.  **Configure Project**:
    *   **Root Directory**: Click "Edit" and select `frontend`.
    *   **Framework Preset**: Vite (should contain default settings).
    *   **Build Command**: `npm run build` (default).
    *   **Output Directory**: `dist` (default).
4.  **Environment Variables**:
    *   `VITE_API_URL`: `https://dental-api.onrender.com/api` (Use the URL you copied from Render).
    *   `VITE_BACKEND_URL`: `https://dental-api.onrender.com` (Same URL, no `/api`).
5.  **Deploy**: Click "Deploy".

---

## Part 3: Final Checks

1.  Open your Vercel URL.
2.  Try logging in or registering.
3.  Check if images load (they will be served from the backend).
    *   *Note*: On Render's free tier, uploaded files are **ephemeral** (they disappear after restart). For production, you should configure AWS S3.
    *   The `app.py` has AWS configuration spots. If you have S3, set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_BUCKET_NAME` in Render's environment variables.

## Troubleshooting
-   **CORS Error**: If the frontend can't talk to the backend, ensure the Backend URL in Vercel is correct (ensure https).
-   **Database Error**: Check the `DATABASE_URL` in Render.

