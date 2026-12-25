# 🌾 Crop Logbook — AIKosh Agriculture

[![Offline-First PWA](https://img.shields.io/badge/PWA-Offline--First-1A5C2E?style=flat-square&logo=pwa&logoColor=white)](manifest.json)
[![Bilingual](https://img.shields.io/badge/Lang-English%20%7C%20%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-F59E0B?style=flat-square)](js/services/i18n.js)
[![Gemini 2.0 Flash](https://img.shields.io/badge/AI-Gemini%202.0%20Flash-4285F4?style=flat-square&logo=google-gemini&logoColor=white)](js/services/gemini.js)
[![Sarvam AI TTS](https://img.shields.io/badge/Voice-Sarvam%20Bulbul%20v3-8B5CF6?style=flat-square)](js/services/voice.js)
[![Open-Meteo](https://img.shields.io/badge/Weather-Open--Meteo-0EA5E9?style=flat-square)](js/services/weather.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

> **Offline-first, bilingual (English & Hindi) Progressive Web App for Indian farmers — tracking crop journeys from sowing to harvest with smart stage reminders, Mandi/MSP reference data, 7-day weather forecasts, and voice-enabled AI guidance.**

---

## Problem & Solution

Rural connectivity is intermittent, yet farming decisions (irrigation timing, pest scouting, input spend, and harvest readiness) happen daily in the field. **Crop Logbook** runs with zero build-step complexity as a lightweight vanilla JS PWA backed by **IndexedDB + Service Worker caching**, **English/Hindi switching**, **Web Speech + Sarvam AI voice synthesis**, and an optional **Gemini 2.0 Flash** agriculture assistant ("AI Kosh Kisan Mitra").

---

## System Architecture

```mermaid
flowchart TB
    UI["index.html + js/app.js\n(10-View Mobile PWA Shell)"] --> Pages["Pages: Dashboard · Logbook · Market\nGuidance · Analytics · Weather · News\nInputs · Community · AI Chat"]
    UI --> I18n["I18n Service\n(EN / HI Toggle)"]
    Pages --> Store["StorageService\n(IndexedDB CropLogbookDB + LocalStorage)"]
    Pages --> Crops["Indian Crops DB\n(MSP · ICAR Seed Varieties · Growth Cycles)"]
    Pages --> Weather["WeatherService\n(Open-Meteo 7-Day Forecast)"]
    Pages --> AI["GeminiService\n(Gemini 2.0 Flash + Offline Fallback)"]
    Pages --> Voice["VoiceService\n(Web Speech STT + Sarvam Bulbul v3 TTS)"]
    Voice -->|POST /api/tts| Proxy["proxy-server.js\n(Local Node CORS Proxy :3001)"]
    Proxy --> Sarvam["Sarvam AI TTS API"]
    SW["sw.js (Service Worker)\nApp Shell + Network-First API Cache"] -.-> UI
```

---

## Key Features

- **10 Modular Field Views**:
  - **Primary Nav**: `Dashboard` (Kharif/Rabi/Zaid greeting, active crop summary, input spend, smart reminders, sowing calendar), `Logbook` (sowing-to-harvest tracking), `Market` (Mandi & MSP reference), and `Guidance` (crop-specific soil, irrigation, pest, and seed guidance).
  - **Drawer Nav**: `Analytics`, `Weather` (7-day Open-Meteo forecast with WMO code mapping), `News`, `Inputs` (fertilizer/seed expense tracker), `Community`, and `AI Chat`.
- **Offline-First Storage (`sw.js` + `js/services/storage.js`)**:
  - Pre-caches the App Shell and caches API responses (`open-meteo.com`, `generativelanguage.googleapis.com`) using a network-first strategy.
  - Persists structured records in IndexedDB (`CropLogbookDB` v2 across 7 object stores: `journeys`, `prefs`, `inputs`, `seeds`, `knowledge`, `marketCache`, `syncQueue`) with automatic `localStorage` fallback.
- **Voice-First Bilingual UX (`en-IN` / `hi-IN`)**:
  - Speech-to-text input via Web Speech API and natural Indian voice output via **Sarvam AI (`bulbul:v3`)** routed through `proxy-server.js`, with browser speech synthesis fallback.
- **Indian Crops Knowledge Base (`js/data/crops.js`)**:
  - Encodes duration, ideal yield/acre, MSP benchmarks, target states, ICAR-recommended seed varieties, and day-by-day critical growth-stage checklists (e.g., Crown Root Initiation, Tillering, Flowering).

---

## Directory Structure

```text
aikosh-projects/
├── index.html                 # PWA shell, bottom navigation, drawer & header
├── manifest.json              # Web App Manifest (standalone, portrait-primary)
├── sw.js                      # Service Worker (App Shell + dynamic API caching)
├── proxy-server.js            # Zero-dependency Node.js CORS proxy for Sarvam TTS
├── css/
│   └── styles.css             # Mobile-first agricultural dark/emerald theme
└── js/
    ├── app.js                 # Hash router, drawer, voice & i18n orchestration
    ├── config.js              # API & TTS configuration (keep keys out of Git)
    ├── data/crops.js          # Indian crop cycles, MSP & seed variety database
    ├── pages/                 # 10 standalone page modules (dashboard..community)
    └── services/              # gemini.js, weather.js, voice.js, location.js, i18n.js, storage.js
```

---

## Quickstart

### 1. Serve the PWA Locally

Because Service Workers and ES/browser storage APIs require HTTP(S) rather than `file://`, serve the project root via any static server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

### 2. Optional: Enable Gemini AI Chat & Sarvam AI Voice

1. Open `js/config.js` locally (never commit real API keys to version control):
   - Add a `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey) for `gemini-2.0-flash` responses (the app includes a built-in fallback responder when unconfigured).
   - Add a `SARVAM_API_KEY` from [Sarvam AI](https://dashboard.sarvam.ai/) for `bulbul:v3` voice output.
2. Start the local CORS proxy for Sarvam TTS:
   ```bash
   node proxy-server.js
   ```
   The proxy listens on `http://localhost:3001` (`POST /api/tts`).

---

## License

Released under the [MIT License](LICENSE).
