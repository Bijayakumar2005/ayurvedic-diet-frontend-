# Ayurvedic Diet Manager

A React and Vite frontend with a Spring Boot REST API, an embedded H2 database and PDF export. The project runs without installing a database server or creating a cloud database account.

**[Deploy the demo to Render and Vercel](DEPLOYMENT.md)**

## What the demo does

- Register a patient, sign in, edit a profile and upload a JPEG or PNG up to 2 MB.
- Search 12 sample foods and view nutrition and Ayurvedic descriptions.
- Create a seven-day plan with one repeating daily menu, view saved plans and download PDFs.
- Request a demo appointment with one of three sample practitioners. Patients see their own requests. Invited doctors see requests for their matching listing.
- Optional chat is off until the server has a Gemini key. The other features run independently.

This educational demo uses simple BMI-based template selection, with a general template for incomplete profiles. It does not diagnose a dosha, calculate a clinical diet or check ingredients against allergies. Goals, preferences and allergies are recorded as text. Use fictional details and sample images only. The appointment flow does not contact practitioners.

## Run on Windows

Use JDK 17, Maven 3.9 and Node.js 22 with npm. Start both terminals from the directory containing this file.

In the first PowerShell window, start the API.

```powershell
Set-Location backend
mvn.cmd clean package
java -jar target/ayurvedic-diet-manager-1.0.0.jar
```

Check [the API health endpoint](http://localhost:8080/api/health). A ready service returns `{"status":"ok"}`.

In the second PowerShell window, start the UI.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open [the app](http://localhost:5173). Vite forwards requests under `/api` and `/uploads` to port 8080. Leave `VITE_API_URL` unset for this workflow. For a production build, run `npm.cmd run build` from the frontend folder.

## Storage

When launched from `backend`, the app creates `backend/data/ayurdiet-h2.mv.db` and stores photos under `backend/data/uploads`. Existing MySQL records and legacy database files are not imported or changed. The H2 console is disabled. Run one backend process per database file.

Local restarts retain data when the same writable directory is used. Set `DATA_DIR` to a private writable directory before startup to change the location. If Windows reports read-only storage, close the app and use a writable directory. For example, run the following in the backend terminal before starting Java.

```powershell
$env:DATA_DIR = Join-Path $env:LOCALAPPDATA 'AyurDietDemo'
```

Changing the folder selects a different database. To retain the original local database, stop the app before copying the database file and uploads to the new location. Never add these files to Git.

**Render Free resets local data on spin-down, restart and redeployment.** The catalog reloads on an empty database. Save a PDF before leaving the demo.

## Verification

Run `mvn.cmd clean verify` inside `backend` and `npm.cmd ci` followed by `npm.cmd run build` inside `frontend`. Backend tests run against isolated in-memory H2 and mock the optional chat provider. The Docker build runs the Maven tests before producing the runtime image.
