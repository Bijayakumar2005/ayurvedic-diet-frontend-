# Host Ayurvedic Diet Manager on Render and Vercel

Use one Render Free web service for the API, embedded H2 and uploaded photos. Use Vercel Hobby for the React app. GitHub stores the source. No separate database, file host, API key or local Docker installation is required for the basic demo.

**Use fictional data only.** Render Free can sleep after 15 minutes without incoming traffic. On sleep, restart or redeploy, the service loses accounts, plans, photos and bookings. The sample catalog returns automatically. Download a plan as a PDF to keep it. Vercel Hobby is intended for personal, non-commercial use.

## 1. Put the source on GitHub

1. Extract the source ZIP to a new folder. Open the folder containing `backend`, `frontend` and this guide.
2. Create a new empty repository at [GitHub](https://github.com/new). A private repository is fine. Leave the automatic README, license and .gitignore options unchecked.
3. Open PowerShell in the extracted folder. Replace `YOUR_USERNAME` and the repository name below with your own details.

```powershell
git init -b main
git add .gitignore README.md DEPLOYMENT.md backend frontend
git status --short
git commit -m "Prepare AyurDiet demo with embedded H2"
git remote add origin https://github.com/YOUR_USERNAME/ayurvedic-diet-manager.git
git push -u origin main
```

If you already have a Git repository, use its existing branch and remote. Skip `git init` and `git remote add`. The source ZIP is ready to use on its own.

4. On GitHub, confirm the top level contains `backend` and `frontend`. Open `backend/src/main/java/com/ayurdiet/AyurDietApplication.java` to confirm it was included. The repository should contain no real data, photos, .env files, node_modules or compiled output.

## 2. Create the API on Render

1. Sign in to [Render](https://dashboard.render.com/) and choose **New → Web Service**.
2. Connect your GitHub account and select the repository. Give Render access to it if prompted.
3. Enter these settings. Paths for Docker are relative to the selected root.

| Setting | Value |
| --- | --- |
| Name | An available name such as `ayurdiet-api-demo` |
| Branch | `main` or your current branch |
| Language / runtime | Docker |
| Root Directory | `backend` |
| Dockerfile Path | `./Dockerfile` |
| Docker Build Context Directory | `.` |
| Docker Command | Leave blank |
| Instance Type | Free |
| Health Check Path | `/api/health` |

4. You can leave all environment variables empty for the first deploy. The app reads Render's `PORT` automatically, creates the H2 file and loads 12 foods and 3 demo practitioners. The application generates a signing key on startup if none is set.
5. Select **Create Web Service** or **Deploy Web Service**. Follow the build logs. The Docker build compiles the app, runs its tests and packages the JAR.
6. Once the service is live, copy its HTTPS address. This guide uses `https://YOUR-API.onrender.com` as a placeholder.
7. Open `https://YOUR-API.onrender.com/api/health` with your actual domain. Wait for `{"status":"ok"}`. The bare backend address can show 404 because the UI is on Vercel.

## 3. Deploy the React app on Vercel

1. Open [Vercel New Project](https://vercel.com/new), connect GitHub and import the same repository. Choose a personal Hobby account for a non-commercial demo.
2. Set the following project settings.

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm ci` |

3. Before clicking **Deploy**, add the production environment variable `VITE_API_URL`. Paste your actual Render HTTPS address, for example `https://YOUR-API.onrender.com`. Omit `/api`, `/api/health` and the trailing slash. This is a public browser setting. Keep all private keys on Render.
4. Deploy and copy the stable production domain, for example `https://YOUR-APP.vercel.app`. Use the production domain instead of a changing preview URL. The included `vercel.json` supports direct links and page refreshes.

## 4. Allow the Vercel frontend on Render

1. In Render, open the web service and choose **Environment**.
2. Add `FRONTEND_URL` with the exact Vercel production address, including `https://`, for example `https://YOUR-APP.vercel.app`. Exclude paths such as `/dashboard`.
3. Save and redeploy the backend. Wait for the health check to pass. Create demo accounts only after this last redeploy.
4. If you change the Render URL later, update `VITE_API_URL` in Vercel and redeploy the frontend. If the Vercel domain changes, update `FRONTEND_URL` in Render and redeploy the backend.

## 5. Verify the live site

- Open the Vercel production domain. Register with the **Patient** role and fictional details, then sign in.
- Search for **Quinoa** and open its detail page. Edit the profile and test a small PNG or JPEG.
- Generate a plan, refresh the detail page, open **View All Plans** and download the PDF.
- Request a future appointment in Indian Standard Time and check **My appointments**. This saves a demo request only.
- Sign out and log in again before the service sleeps. A cold start may take about a minute.

## Optional Render settings

The patient demo works without these settings. Add any desired values before the final redeploy to avoid resetting a session later.

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Optional long random signing key. Otherwise the app generates a key per start. |
| `DOCTOR_INVITE_CODE` | Set a private random code to enable doctor signup. Choose **Doctor** and use the matching sample listing email and code. Without this code only patients can sign up. |
| `GEMINI_API_KEY` | Optional external integration for live AI chat. Leave unset to stay with two hosting services and use the built-in offline message. Provider quotas and terms apply separately. |
| `GEMINI_MODEL` | Optional model identifier if live chat is enabled. |

A doctor account must match one of `meera.sharma@ayurdiet.com`, `arjun.nair@ayurdiet.com` or `kavita.deshmukh@ayurdiet.com`. These are demo identifiers. The application does not send email. Use only sample data. Doctor invitations are for demonstration and do not verify professional credentials.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| API returns 404 at its root | Open `/api/health` on Render and use the Vercel domain for the UI. |
| API reports storage unavailable | Check that the process can write to its data folder. On Render Free, leave `DATA_DIR` and `UPLOAD_DIR` unset. |
| Signup fails or the browser reports CORS | Confirm the two exact HTTPS origins and redeploy after editing settings. A preview domain needs its own entry in the comma-separated `FRONTEND_URL` list. |
| App cannot find Java sources | Confirm `backend/src/main` exists on GitHub and the Docker context is `.` under `backend`. |
| Refreshing a page returns 404 | Confirm Vercel uses `frontend` as root and `frontend/vercel.json` is present. |
| A previous login no longer works | If Render reset its free filesystem, sign up again with sample details. |
| Need to retain data between restarts | A persistent disk on a paid Render service can hold H2 and photos under one writable mount. Point `DATA_DIR` at the mount and run a single instance. The free plan does not provide a persistent disk. |

## Provider documentation

- [Render Free storage and idle limits](https://render.com/docs/free)
- [Render Docker deployment](https://render.com/docs/docker) and [monorepo paths](https://render.com/docs/monorepo-support)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Vite routing](https://vercel.com/docs/frameworks/frontend/vite) and [environment variables](https://vercel.com/docs/environment-variables)
