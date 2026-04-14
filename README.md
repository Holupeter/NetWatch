# NetWatch Vue

Enterprise-style network monitoring dashboard built with Vue 3 + Vite + TypeScript.

## Features (from PRD)
- Reactive **Node Status Grid** powered by Pinia.
- ISP **A/B Comparison** with ApexCharts + failover simulation.
- Real-time **Event Log** with `<TransitionGroup>` animations and severity filters.
- System-wide **Critical Alert Overlay** mounted via Vue Teleport.
- **Simulation Mode** + “Burst” button to instantly showcase reactive states.

## Setup
```bash
npm install
npm run dev
```

## Notes
- Data is simulated (no router required). Core update loop lives in `src/composables/useNetworkMonitor.ts`.

