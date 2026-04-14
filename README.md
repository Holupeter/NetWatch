# NetWatch Vue — Enterprise Network Monitoring Dashboard (Frontend)

NetWatch Vue is a high-performance, developer-centric **single-page dashboard** that turns noisy infrastructure signals into **actionable network health insight**. It’s designed as a modern alternative to legacy monitoring UIs (e.g., WinBox/PRTG-style experiences), with a clean “single pane of glass” layout optimized for rapid troubleshooting.

This repo currently ships a **frontend-only** build with a **Simulation Mode** so recruiters and reviewers can see reactive behavior immediately—no MikroTik router required.

## Why it exists (PRD goals)
- **Problem:** Many network tools are powerful but visually dated and slow to interpret under pressure.
- **Solution:** A reactive SPA that makes failures and degradations obvious, while still surfacing the metrics engineers care about.
- **Audience:** Network Engineers, IT Analysts, TechOps/NOC operators, and infrastructure-minded developers.

## Core product behaviors (PRD features)

### 1) Reactive Network Status Grid (source of truth)
- A bento-style grid of **Node Cards** representing network segments (HQ, Server Room, Firewall, Primary/Secondary ISP).
- All components react to the **same global state** (Pinia): if the Primary ISP fails, status badges, log items, and alerts update instantly without refresh.

### 2) ISP “A/B” comparison engine (dual-WAN)
- Side-by-side comparison of two WAN links (e.g., **Starlink vs MTN Nigeria**).
- Displays **latency (ms)** and **throughput (Mbps)** using ApexCharts.
- Includes a **Failover** control to simulate a primary link switching event and demonstrate transition handling.

### 3) Real-time event log with smooth animations
- A streaming log of node pings, WAN behavior, and “infrastructure-ish” events.
- New items are **prepended** to the top of the list.
- Severity filtering supports **Critical / Warning / Info**, with animated list transitions using Vue’s `<TransitionGroup>`.

### 4) Critical alert overlay (Teleport)
- A system-wide “Critical Alert” modal appears when a major node reports **DOWN**.
- Rendered via **Vue Teleport** to `body` to avoid stacking-context issues across nested bento layouts.
- Supports accessible dialog semantics and keyboard escape to dismiss.

## UI/UX design (PRD styling)
- **Design language:** Enterprise Glassmorphism (blurred panels, subtle borders, high-contrast type).
- **Layout:** Responsive bento grid suitable for desktop NOC views and smaller tablet screens.
- **Palette mapping:**
  - Stable: Emerald (`success`)
  - Degraded: Amber (`warning`)
  - Down: Rose (`danger`)
  - Background: Neutral-950 (dark mode default)

## Technical stack (PRD)
- **Vue 3** (Composition API with `<script setup>`)
- **Vite** (fast dev server + production bundling)
- **Pinia** (global network state store)
- **Tailwind CSS v4** (utility-first styling for glass + bento layout)
- **Lucide-Vue-Next** (icons)
- **ApexCharts** (time-series visualization)

## Architecture notes (recruiter-friendly)
NetWatch Vue is structured to keep concerns clear and maintainable:
- **State lives in Pinia:** `src/stores/network.ts` is the single source of truth.
- **Polling/simulation lives in a composable:** `src/composables/useNetworkMonitor.ts` drives periodic updates.
- **UI is componentized:** the dashboard is built from small, reusable building blocks under `src/components/`.
- **TypeScript-first:** core domain interfaces are defined in `src/types/network.ts`.

## Simulation Mode (portfolio-ready)
Simulation is the intentional “demo engine” of the app:
- **Simulation Mode:** enables random, realistic health changes over time.
- **Burst:** forces a one-shot randomization so reviewers can quickly see all states (stable/degraded/down), animations, and modal behavior.

If you notice the critical modal closing on its own during simulation, that’s because the alert is tied to live state: when all nodes recover from `down`, the overlay is removed.

## Getting started
Prereqs: Node.js + npm

```bash
npm install
npm run dev
```

Then open the URL printed by Vite (commonly `http://localhost:5173`).

### Production build
```bash
npm run build
npm run preview
```

## Project layout
- `src/App.vue` — dashboard composition (bento layout + overlay)
- `src/stores/network.ts` — network status store + simulation logic
- `src/composables/useNetworkMonitor.ts` — polling loop abstraction
- `src/components/*` — node grid/cards, ISP comparison charts, event log, critical overlay
- `src/types/network.ts` — domain interfaces (nodes, ISPs, events, alerts)

## Roadmap (not implemented yet)
This PRD-ready frontend is intentionally backend-agnostic. A next iteration can add:
- Real router data ingestion (RouterOS API / SNMP / ping health checks)
- Persistent metrics + incident history (SQLite/Postgres)
- Live streaming updates via WebSocket/SSE
- AuthN/AuthZ for multi-user enterprise deployments
