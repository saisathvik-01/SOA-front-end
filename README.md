# CertiVerify Global Frontend

React 19 and Vite frontend for the CertiVerify Global credential platform.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- The CertiVerify API Gateway running locally or at a configured URL

## Run locally

```powershell
npm ci
npm run dev
```

Vite serves the app at `http://localhost:5173` by default. The frontend calls
the API Gateway at `http://localhost:8080` unless `VITE_API_BASE_URL` is set.
Copy `.env.example` to `.env` to configure the API URL.

## Build

```powershell
npm run build
npm run preview
```

## Docker

Build and run the frontend container with:

```powershell
docker build -t certiverify-frontend .
docker run --rm -p 5173:80 certiverify-frontend
```

The backend microservices are maintained and started separately from this
frontend repository.
