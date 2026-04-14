import { onMounted, onUnmounted } from "vue";

import { useNetworkStore } from "@/stores/network";

let intervalHandle: number | null = null;
let owners = 0;

export function useNetworkMonitor(options?: { intervalMs?: number; autostart?: boolean }) {
  const store = useNetworkStore();
  const intervalMs = options?.intervalMs ?? 2000;
  const autostart = options?.autostart ?? true;

  const start = () => {
    if (intervalHandle !== null) return;
    store.seedInitialLogs();
    store.tick();
    intervalHandle = window.setInterval(() => store.tick(), intervalMs);
  };

  const stop = () => {
    if (intervalHandle === null) return;
    window.clearInterval(intervalHandle);
    intervalHandle = null;
  };

  onMounted(() => {
    owners += 1;
    if (autostart) start();
  });

  onUnmounted(() => {
    owners = Math.max(0, owners - 1);
    if (owners === 0) stop();
  });

  return {
    start,
    stop,
    toggleSimulation: () => store.setSimulationEnabled(!store.simulationEnabled),
    simulateBurst: () => store.simulateOneShot(),
    toggleFailover: () => store.toggleFailover(),
  };
}

