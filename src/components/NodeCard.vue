<script setup lang="ts">
import { ArrowDownUp, CircleCheck, CircleX, TriangleAlert } from "lucide-vue-next";
import { computed } from "vue";

import GlassPanel from "@/components/GlassPanel.vue";
import type { NetworkNode } from "@/types/network";

const props = defineProps<{
  node: NetworkNode;
}>();

const statusMeta = computed(() => {
  if (props.node.status === "down") {
    return {
      label: "Down",
      badge: "bg-rose-600/20 text-rose-100 ring-1 ring-rose-500/35",
      icon: CircleX,
    };
  }
  if (props.node.status === "degraded") {
    return {
      label: "Warning",
      badge: "bg-amber-400/15 text-amber-100 ring-1 ring-amber-400/35",
      icon: TriangleAlert,
    };
  }
  return {
    label: "Up",
    badge: "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-500/30",
    icon: CircleCheck,
  };
});
</script>

<template>
  <GlassPanel class="relative overflow-hidden">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <div class="truncate text-sm font-semibold">{{ node.name }}</div>
        <div v-if="node.location" class="mt-1 text-xs text-neutral-400">{{ node.location }}</div>
      </div>
      <div
        class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold tracking-wide"
        :class="statusMeta.badge"
      >
        <component :is="statusMeta.icon" class="h-3.5 w-3.5" />
        {{ statusMeta.label }}
      </div>
    </div>

    <div class="mt-4 grid grid-cols-2 gap-3">
      <div class="rounded-xl bg-neutral-900/50 p-3 ring-1 ring-white/5">
        <div class="flex items-center gap-2 text-xs text-neutral-400">
          <ArrowDownUp class="h-4 w-4" />
          Latency
        </div>
        <div class="mt-2 text-lg font-semibold tabular-nums">
          {{ node.latencyMs }}<span class="text-xs text-neutral-400">ms</span>
        </div>
      </div>
      <div class="rounded-xl bg-neutral-900/50 p-3 ring-1 ring-white/5">
        <div class="flex items-center gap-2 text-xs text-neutral-400">
          <ArrowDownUp class="h-4 w-4" />
          Throughput
        </div>
        <div class="mt-2 text-lg font-semibold tabular-nums">
          {{ node.throughputMbps }}<span class="text-xs text-neutral-400">Mbps</span>
        </div>
      </div>
    </div>

    <div class="mt-3 text-[11px] text-neutral-500">Updated {{ new Date(node.lastUpdatedAt).toLocaleTimeString() }}</div>
  </GlassPanel>
</template>

