<script setup lang="ts">
import { ClipboardList } from "lucide-vue-next";
import { computed, ref } from "vue";

import EventDetailsOverlay from "@/components/EventDetailsOverlay.vue";
import GlassPanel from "@/components/GlassPanel.vue";
import SeverityPill from "@/components/SeverityPill.vue";
import { useNetworkStore } from "@/stores/network";
import type { EventLogItem, Severity } from "@/types/network";

const store = useNetworkStore();
const filter = ref<Severity | "all">("all");
const selected = ref<EventLogItem | null>(null);

const filtered = computed(() => {
  if (filter.value === "all") return store.logs;
  return store.logs.filter((l) => l.severity === filter.value);
});

const tabs: Array<{ key: Severity | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "critical", label: "Critical" },
  { key: "warning", label: "Warning" },
  { key: "info", label: "Info" },
];

const tabClass = (key: Severity | "all") =>
  key === filter.value
    ? "bg-neutral-100 text-neutral-950"
    : "bg-neutral-900/60 text-neutral-200 ring-1 ring-white/10 hover:ring-white/20";
</script>

<template>
  <GlassPanel class="flex h-[460px] flex-col gap-3">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 text-sm font-semibold">
          <ClipboardList class="h-4 w-4 text-neutral-200" />
          Real-time Event Log
        </div>
        <div class="mt-1 text-xs text-neutral-400">New events are prepended with smooth enter transitions.</div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        class="rounded-full px-3 py-1.5 text-xs font-semibold"
        :class="tabClass(t.key)"
        @click="filter = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-neutral-900/35 ring-1 ring-white/5">
      <TransitionGroup name="log" tag="ul" class="divide-y divide-white/5">
        <li v-for="item in filtered" :key="item.id" class="px-4 py-3">
          <button
            type="button"
            class="w-full rounded-xl p-2 text-left hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-white/20"
            aria-haspopup="dialog"
            @click="selected = item"
          >
            <div class="flex items-center gap-3">
              <SeverityPill :severity="item.severity" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-xs font-semibold text-neutral-200">{{ item.source }}</div>
                <div class="mt-0.5 text-xs text-neutral-400">{{ item.message }}</div>
              </div>
              <div class="shrink-0 text-[11px] text-neutral-500 tabular-nums">
                {{ new Date(item.ts).toLocaleTimeString() }}
              </div>
            </div>
          </button>
        </li>
      </TransitionGroup>
    </div>

    <EventDetailsOverlay :item="selected" @close="selected = null" />
  </GlassPanel>
</template>

<style scoped>
.log-enter-active,
.log-leave-active {
  transition: transform 260ms ease, opacity 260ms ease;
}
.log-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.log-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
