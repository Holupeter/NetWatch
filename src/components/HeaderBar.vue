<script setup lang="ts">
import { Activity, Shuffle, ToggleLeft, ToggleRight, TriangleAlert } from "lucide-vue-next";
import { computed } from "vue";

import GlassPanel from "@/components/GlassPanel.vue";
import { useNetworkStore } from "@/stores/network";

const emit = defineEmits<{
  (e: "toggleSimulation"): void;
  (e: "simulateBurst"): void;
}>();

const store = useNetworkStore();

const statusText = computed(() => {
  if (store.hasCritical) return "Critical";
  if (store.nodes.some((n) => n.status === "degraded")) return "Degraded";
  return "Stable";
});

const statusClass = computed(() => {
  if (store.hasCritical) return "text-rose-200";
  if (store.nodes.some((n) => n.status === "degraded")) return "text-amber-100";
  return "text-emerald-200";
});
</script>

<template>
  <GlassPanel class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex items-center gap-3">
      <div class="grid h-11 w-11 place-items-center rounded-xl bg-neutral-900/60 ring-1 ring-white/10">
        <Activity class="h-5 w-5 text-neutral-100" />
      </div>
      <div class="leading-tight">
        <div class="text-sm font-semibold tracking-wide">NetWatch Vue</div>
        <div class="text-xs text-neutral-400">
          Single pane of glass ·
          <span class="font-medium" :class="statusClass">{{ statusText }}</span>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-neutral-900/60 px-3 py-2 text-xs font-semibold ring-1 ring-white/10 hover:ring-white/20"
        @click="emit('toggleSimulation')"
      >
        <component :is="store.simulationEnabled ? ToggleRight : ToggleLeft" class="h-4 w-4" />
        Simulation Mode
      </button>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-neutral-900/60 px-3 py-2 text-xs font-semibold ring-1 ring-white/10 hover:ring-white/20"
        @click="emit('simulateBurst')"
      >
        <Shuffle class="h-4 w-4" />
        Burst
      </button>

      <div
        v-if="store.hasCritical"
        class="inline-flex items-center gap-2 rounded-xl bg-rose-600/15 px-3 py-2 text-xs font-semibold text-rose-100 ring-1 ring-rose-500/35"
      >
        <TriangleAlert class="h-4 w-4" />
        Alert Active
      </div>
    </div>
  </GlassPanel>
</template>

