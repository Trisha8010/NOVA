# NOVA Terminal • Smart Market Watchlist & Financial Intelligence

NOVA Terminal is a state-of-the-art, high-conviction financial workstation designed to filter market noise, highlight meaningful asset deltas, and provide AI-driven technical intelligence across global markets.

---

## 🚀 Product Pitch

> The standalone 100-word product pitch and design rationale document is available in [PRODUCT_PITCH.md](./PRODUCT_PITCH.md).

---

## ✨ Core Features & Platform Architecture

### 1. ⏱️ Time-Machine Baseline Checkpoints
Instead of forcing traders to track arbitrary 24-hour ticker fluctuations, NOVA Terminal compares live prices against your **exact last-visit checkpoint**. 
- **Acknowledge Baseline**: Click "Acknowledge Checkpoint" to lock in current market prices as your new baseline.
- **Custom Sensitivity Sliders**: Filter out minor tick noise (e.g. only highlight assets moving > 1.5% or 3.0%).

### 2. 📊 Interactive SVG Trend Sparklines & Modal Explainer
- **High-Density Price Curves**: Real-time intraday and 12-week price trend sparklines.
- **Support & Resistance Detection**: Automatically plots support/resistance levels and period high/low points.
- **Modal Explainer**: Clicking any graph opens an in-depth trend explainer overlay explaining what the graph represents with full hover price inspection.

### 3. 🤖 Live AI Technical & Volume Catalyst Assessment
- Powered by an integrated research engine API (`/api/research?symbol=...`).
- Generates on-demand institutional summary notes, analyst consensus ratings, and key volume catalyst signals for any equity or crypto asset.

### 4. 🌍 Global Financial Hubs Exposure Heat Map
- Interactive regional exposure cards covering **North America**, **Europe & UK**, **Asia-Pacific**, **Emerging Markets**, and **Digital Asset Nodes**.
- Inspect market representation, active macro drivers, sector weight density, and regional anchor tickers.
- One-click bulk addition of regional market leaders directly into your watchlist.

### 5. 🔐 Multi-Watchlist & Database Persistence
- Multi-user authentication system backed by **SQLite (WAL Mode)**.
- Create multiple custom watchlists (e.g. *AI Semiconductors*, *Global Macro*, *Crypto Infrastructure*).
- Complete session separation: logging out automatically clears in-memory state and notifies the application.

### 6. 🎨 Premium Dark & Light Themes
- Built with a dark-mode-first aesthetic using curated HSL color tokens, glassmorphism overlays, and smooth micro-animations.
- Instant theme toggle in the top bar with full persistence.

---

## 🛠️ Tech Stack & Architecture Choices

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | Server-side rendering, streaming API routes, and Turbopack performance |
| **UI & Logic** | React 19 & TypeScript | Strict type safety, clean state isolation, and zero runtime type errors |
| **Styling** | Tailwind CSS v4 & Vanilla CSS | Dynamic CSS variables, curated dark themes, glassmorphism cards |
| **Database** | SQLite with WAL Mode (`better-sqlite3`) | Low latency, embedded ACID storage for user sessions and watchlists |
| **Data Engine** | Yahoo Finance Real-time API | Institutional quote fetching with automatic fallbacks and mock resilience |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js `v18.x` or higher
- npm `v9.x` or higher

### Installation & Setup

1. **Clone & Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Verify Type-Safety & Build Production Bundle**
   ```bash
   npx tsc --noEmit
   npm run build
   ```

---

## 📁 Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/             # Backend API routes (auth, watchlist, quotes, research, chart, etc.)
│   │   ├── globals.css      # CSS Design system, dark variables, glassmorphism
│   │   ├── layout.tsx       # Root layout with ThemeProvider, Topbar, Sidebar
│   │   └── page.tsx         # Dashboard workstation container
│   ├── components/
│   │   ├── AdvancedWatchlistTable.tsx  # Primary watchlist table workstation
│   │   ├── AuthModal.tsx               # Login & Signup modal dialog
│   │   ├── ChartExplainerModal.tsx     # Interactive SVG graph explainer & AI analysis
│   │   ├── GlobalMarketMap.tsx         # Global financial hubs exposure heatmap
│   │   ├── Sidebar.tsx                 # Navigation sidebar
│   │   ├── Topbar.tsx                  # Header bar with user profile, theme toggle, and Help guide
│   │   ├── WorkspaceViews.tsx          # Home Overview & Market Intelligence workstations
│   │   └── Toaster.tsx                 # Toast notification system
│   └── lib/
│       ├── auth.ts          # Session authentication utilities
│       ├── db.ts            # SQLite database initializer and schemas
│       └── yahoo.ts         # Financial quote data service
├── next.config.ts           # Next.js configuration (devIndicators disabled)
└── package.json
```

---

## ⚡ Key Engineering Decisions & Trade-offs

1. **SQLite WAL Mode**: Selected SQLite over external cloud databases for zero-latency local read/writes, simplified self-contained deployment, and crash-resilient Write-Ahead Logging.
2. **Time-Machine Checkpoints over Intraday Noise**: Rather than polling prices every second and inducing trader fatigue, NOVA calculates net movement from your last acknowledged checkpoint.
3. **No-Store Auth Caching**: `cache: 'no-store'` is enforced on session checks to ensure instant UI reactivity upon login/logout events without stale HTTP cache hits.
