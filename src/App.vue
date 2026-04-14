<script setup lang="ts">
import CriticalAlertOverlay from "@/components/CriticalAlertOverlay.vue";
import EventLog from "@/components/EventLog.vue";
import HeaderBar from "@/components/HeaderBar.vue";
import IspComparison from "@/components/IspComparison.vue";
import NodeGrid from "@/components/NodeGrid.vue";
import { useNetworkMonitor } from "@/composables/useNetworkMonitor";

const monitor = useNetworkMonitor({ intervalMs: 2000, autostart: true });
</script>

<template>
  <div class="subtle-grid min-h-screen">
    <div class="mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <HeaderBar @toggleSimulation="monitor.toggleSimulation()" @simulateBurst="monitor.simulateBurst()" />

      <main class="mt-5 space-y-4">
        <NodeGrid>
          <template #side>
            <div class="grid gap-4">
              <IspComparison />
              <EventLog class="min-h-[420px]" />
            </div>
          </template>
        </NodeGrid>
      </main>
    </div>

    <CriticalAlertOverlay />
  </div>
</template>

