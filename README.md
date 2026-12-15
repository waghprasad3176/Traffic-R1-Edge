# Traffic-R1 Edge

**Smarter Roads. Powered by Your Smartphone.**

> Built for **iQOO Builders Cup – India Edition** • Category: **Open Innovation**

Traffic-R1 Edge is a mobile-first smart-city prototype demonstrating how ordinary smartphones can function as portable traffic intelligence nodes—combining browser camera capture, smartphone GPS, modular edge AI interfaces, and a deterministic four-way adaptive traffic simulation engine.

---

## Key Features & Screens

1. **Animated 3-Second Splash Screen** — Custom Traffic-R1 Edge emblem, animated 4-way intersection, cycling signals, scanning radar waves, and smart-city node links.
2. **Main Dashboard** — Live junction context, GPS/camera/AI status indicators, congestion classification, total vehicle count, adaptive green recommendation, vehicle category breakdown, queue activity chart, and an interactive miniature intersection.
3. **Live AI Scanner** — Real `navigator.mediaDevices.getUserMedia` smartphone camera integration, image/video upload preview, and Demo Scene mode with category-colored bounding boxes (`Car`, `Bus`, `Truck`, `Motorcycle`, `Auto-rickshaw`), confidence scores, and tracking IDs. Explicitly displays **SIMULATION MODE** and never renders fabricated bounding boxes over live camera or uploaded footage.
4. **Intelligent Traffic Simulator** — Interactive 4-way SVG intersection (North, South, East, West approaches, lane markings, zebra crossings, yellow + all-red clearance intervals). Supports **Fixed-Time** vs. **Queue-Based Adaptive** signal modes running on the **exact same seeded vehicle arrival stream** for fair comparison. Decision-support simulation only.
5. **Emergency Vehicle Priority** — Simulated ambulance approach demonstration with animated proposed green corridor, estimated queue clearance calculation, and signal recommendation timeline.
6. **Traffic Analytics** — Interactive Recharts dashboard (vehicle distribution donut, queue density time-series, Fixed-Time vs. Adaptive comparison charts) computed directly from live simulator state plus LocalStorage run history.
7. **Location Intelligence** — Browser Geolocation API integration with automatic fallback to clearly labeled Demonstration Locations when GPS permission is denied or unavailable, plus local check-in logging.
8. **AI Model Information** — Technical specification for the proposed **YOLOv8n** architecture (`640×640`, planned datasets, 5 Indian road-user classes, ONNX Runtime Web / NNAPI target), transparently displaying `Not evaluated` for unverified benchmarks.
9. **Project Architecture** — Interactive 7-stage animated pipeline from Smartphone Camera to Mobile Dashboard.

---

## Tech Stack

- **React 18 + TypeScript**
- **Vite**
- **Tailwind CSS**
- **Framer Motion**
- **Lucide Icons**
- **Recharts**
- **Browser APIs**: `getUserMedia`, `geolocation`, `localStorage`

---

## Project Structure

```text
src/
├── assets/         # Demonstration junctions, scanner scenes, pipeline metadata
├── components/     # SplashScreen, IntersectionCanvas, BottomNav, TopStatusBar, GlassCard
├── hooks/          # useSimulation, useCamera, useGeolocation
├── pages/          # All 9 screens + Settings hub
├── services/       # DemoInferenceService, RealInferenceService, cameraService, gpsService
├── simulation/     # Deterministic arrival generator & Fixed vs Adaptive engine
├── types/          # Shared TypeScript interfaces
└── utils/          # Seeded PRNG, localStorage helpers, formatters
```

---

## Local Installation & Running

### Prerequisites

- Node.js 18+ (tested with Node 22.18)
- npm 9+

### Steps

```bash
# 1. Navigate to project directory
cd traffic-r1-edge

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> **Note on Camera & GPS on Mobile:** Browsers require a secure context (`https://` or `localhost`) to grant camera (`getUserMedia`) and GPS (`geolocation`) permissions.

### Typecheck & Production Build

```bash
npm run lint
npm run build
npm run preview
```

---

## Deploying to Vercel

This project includes `vercel.json` for single-page application routing and zero-config Vite detection.

### Option A — Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).

### Option B — GitHub + Vercel Dashboard

1. Push the `traffic-r1-edge` directory to a GitHub repository.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep default Vite settings (`npm run build` / `dist`) and click **Deploy**.
