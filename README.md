<div align="center">
  <img src="docs/assets/adhura-logo.png" width="120" alt="adhura Logo" />

  <h1>adhura</h1>

  **An atmospheric, mood-driven productivity workspace — combining a Firebase-synced task manager, context-aware AI assistant, live weather effects, and an interactive audio visualizer.**

  ![React](https://img.shields.io/badge/React-19-312E81?style=for-the-badge&logo=react&logoColor=white)
  ![Vite](https://img.shields.io/badge/Vite-SPA-6D28D9?style=for-the-badge&logo=vite&logoColor=white)
  ![Firebase](https://img.shields.io/badge/Firebase-Auth_&_Firestore-D97706?style=for-the-badge&logo=firebase&logoColor=white)
  ![Audio](https://img.shields.io/badge/p5.js-Tone.js-0F766E?style=for-the-badge)

  <p>
    <a href="#ambient-workspace">Workspace</a> &bull;
    <a href="#features-inside">Features</a> &bull;
    <a href="#architecture--stack">Architecture</a> &bull;
    <a href="#local-setup">Setup</a>
  </p>
</div>

---

## Ambient Workspace

**adhura** turns everyday task tracking into a calm, atmospheric workspace. It pairs time-of-day wallpapers, live geolocation weather overlays, and reactive audio visuals with a structured task manager and an inline AI assistant.

<div align="center">
  <img src="docs/assets/adhura-preview.png" alt="adhura Workspace Preview" width="800" />
</div>

---

## Features Inside

- **Task Manager (`src/components/TaskManager/`):** Track tasks with priorities, deadlines, progress percentages, `TaskTabs`, and `WeeklySummary`, synced across **Firebase Firestore** and local **IndexedDB** (`idBHelpers.js`).
- **Context-Aware AI Assistant (`askAgent.js`):** Queries OpenRouter with the active task's title, deadline, priority, and progress for focused, step-by-step suggestions.
- **Live Weather & Glass Effects:** Reads geolocation weather via `WeatherService.js` and renders dynamic `RainGlass` and `WeatherEffects` overlays.
- **Music Player & Audio Visualizer:** Built-in `MusicPlayer` paired with a `p5` / `p5.sound` / `tone` reactive `Visualizer` (with toggles for flash, zoom, and hue).
- **Mood Wallpapers & Quotes:** Switch between morning, afternoon, evening, and night wallpapers (`src/assets/wallpapers/`) and customize quote modes (`QuoteBox.jsx`, `QuoteSettings.jsx`).

---

## Architecture & Stack

```mermaid
flowchart LR
    subgraph UI["React 19 Workspace (src/)"]
        App["App & TopBar / BottomTray"]
        Tasks["TaskManager & WeeklySummary"]
        Ambience["MoodBackground, WeatherEffects & RainGlass"]
        Audio["MusicPlayer & Visualizer (p5 / Tone.js)"]
    end

    subgraph Services["Data & Integrations"]
        FB["Firebase (Auth + Firestore)"]
        IDB["IndexedDB (idBHelpers.js)"]
        OR["OpenRouter API (askAgent.js)"]
        WX["WeatherService.js"]
    end

    App --> Tasks
    App --- Ambience
    App --- Audio
    Tasks --> FB
    Tasks --> IDB
    Tasks --> OR
    Ambience --> WX
```

- **Frontend:** React 19, Vite, Framer Motion, Three.js / `@react-three/fiber` / `@react-three/drei`, `react-hot-toast`, `marked`
- **Audio & Graphics:** `p5`, `p5.sound`, `react-p5`, `tone`
- **Backend & Storage:** Firebase (Auth, Firestore, Storage), IndexedDB, OpenRouter API

---

## Local Setup

**Prerequisites:** [Node.js](https://nodejs.org/) (v18+)

```bash
git clone https://github.com/UmerCodes19/adhura.git
cd adhura
npm install
```

Configure `VITE_OPENROUTER_API_KEY` in `.env` at the project root:

```env
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
```

```bash
npm run dev       # Start local dev server
npm run build     # Production build
npm run preview   # Preview production bundle
npm run lint      # Run ESLint
```
