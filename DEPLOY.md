# Step-by-Step Deployment Guide

Follow these steps to deploy the Pastebin app on Vercel with Upstash Redis.

---

## Step 1: Create an Upstash Redis database (persistence)

1. Go to **https://upstash.com** and sign up or log in (free tier is enough).
2. In the dashboard, click **Create Database**.
3. Choose a name (e.g. `pastebin-redis`), region close to you, and leave the rest as default.
4. Click **Create**.
5. On the database page, open the **REST API** section.
6. Copy:
   - **UPSTASH_REDIS_REST_URL** (e.g. `https://xxxx.upstash.io`)
   - **UPSTASH_REDIS_REST_TOKEN** (long string)

Keep these for Step 4. You’ll add them in Vercel.

---

## Step 2: Put your code on GitHub

### Option A: New repository (recommended for submission)

1. Go to **https://github.com** and sign in.
2. Click the **+** (top right) → **New repository**.
3. Name it (e.g. `pastebin-app`), set visibility to **Public**.
4. Do **not** check “Add a README” (you already have one).
5. Click **Create repository**.
6. Open **PowerShell** (or Terminal) on your computer and run:

   ```powershell
   cd C:\Users\HP\Desktop\programming
   git init
   git add .
   git commit -m "Initial commit: Pastebin app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

   Replace `YOUR_USERNAME` with your GitHub username and `YOUR_REPO_NAME` with the repo name (e.g. `pastebin-app`).

### Option B: You already use Git here

If the folder is already a Git repo:

```powershell
cd C:\Users\HP\Desktop\programming
git add .
git commit -m "Ready for deployment"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

(If `origin` already exists, use `git remote set-url origin https://...` then `git push -u origin main`.)

---

## Step 3: Deploy on Vercel

1. Go to **https://vercel.com** and sign up or log in (e.g. with GitHub).
2. Click **Add New…** → **Project**.
3. **Import** your GitHub repository (e.g. `pastebin-app`).
4. **Configure:**
   - **Framework Preset:** Next.js (should be auto-detected).
   - **Root Directory:** leave blank (app is at repo root).
   - **Build Command:** `npm run build` (default).
   - **Output Directory:** leave default.
5. Do **not** click Deploy yet. Go to **Environment Variables** first.

---

## Step 4: Add environment variables in Vercel

1. In the same “Import Project” or “Project Settings” page, find **Environment Variables**.
2. Add:

   | Name                         | Value                          | Environment   |
   |-----------------------------|--------------------------------|---------------|
   | `UPSTASH_REDIS_REST_URL`    | (paste from Step 1)            | Production, Preview |
   | `UPSTASH_REDIS_REST_TOKEN`  | (paste from Step 1)             | Production, Preview |

3. (Optional, for automated tests) Add:
   - Name: `TEST_MODE`  
   - Value: `1`  
   - Environment: as needed (e.g. Preview).

4. Click **Deploy** (or **Redeploy** if you already deployed once).

---

## Step 5: Wait for the build and get your URL

1. Vercel will run `npm install` and `npm run build`.
2. When the build finishes, you’ll see a **Visit** link (e.g. `https://pastebin-app-xxx.vercel.app`).
3. That URL is your **deployed URL** for submission.

---

## Step 6: Quick check after deploy

1. **Health check:**  
   Open `https://YOUR_APP.vercel.app/api/healthz`  
   You should see: `{"ok":true}`

2. **Create a paste:**  
   Open `https://YOUR_APP.vercel.app`, type some text, click “Create paste”, and copy the shareable link.

3. **View paste:**  
   Open that link; you should see your text.

If any step fails, see **Troubleshooting** below.

---

## Troubleshooting

| Problem | What to do |
|--------|------------|
| Build fails on Vercel | Check the build log; usually a missing dependency or TypeScript error. Run `npm run build` locally and fix errors. |
| `/api/healthz` returns `{"ok":false}` | Redis env vars are missing or wrong. In Vercel → Project → Settings → Environment Variables, add or fix `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, then redeploy. |
| Creating a paste returns 503 | Same as above; app can’t reach Redis. |
| “Paste not found” right after creating | Rare; check Redis vars and redeploy. If you use `TEST_MODE=1`, make sure you’re not sending `x-test-now-ms` in the past. |

---

## What to submit

- **Deployed URL:** `https://YOUR_APP.vercel.app`
- **Repository URL:** `https://github.com/YOUR_USERNAME/YOUR_REPO_NAME`
- **Short notes:** e.g. “Persistence: Upstash Redis. View limit: increment-then-validate. TTL tests: TEST_MODE=1 and x-test-now-ms header.”
