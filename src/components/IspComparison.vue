<script setup lang="ts">
import { ArrowLeftRight, Network } from "lucide-vue-next";
import { computed, defineAsyncComponent } from "vue";
import type { ApexOptions } from "apexcharts";

import GlassPanel from "@/components/GlassPanel.vue";
import SeverityPill from "@/components/SeverityPill.vue";
import { useNetworkStore } from "@/stores/network";

const store = useNetworkStore();

const ApexChart = defineAsyncComponent(async () => {
  const mod = await import("vue3-apexcharts");
  return mod.default;
});

const chartBase = {
  chart: {
    type: "line",
    height: 180,
    animations: { enabled: true, speed: 350 },
    toolbar: { show: false },
    zoom: { enabled: false },
    foreColor: "#a3a3a3",
  },
  stroke: { width: 2, curve: "smooth" },
  legend: { show: false },
  grid: { borderColor: "rgba(255,255,255,0.06)" },
  xaxis: { labels: { show: false }, axisTicks: { show: false }, axisBorder: { show: false } },
  yaxis: { labels: { formatter: (v: number) => Math.round(v).toString() } },
  tooltip: { theme: "dark" as const },
} satisfies ApexOptions;

const latencySeries = computed(() => {
  return store.isps.map((isp) => ({
    name: isp.name,
    data: store.ispHistory[isp.id].latency.map((p) => p.value),
  }));
});

const throughputSeries = computed(() => {
  return store.isps.map((isp) => ({
    name: isp.name,
    data: store.ispHistory[isp.id].throughput.map((p) => p.value),
  }));
});

const colors = computed(() => ["#38bdf8", "#fbbf24"]);
const activeLabel = computed(() => store.activeIsp?.name ?? "Primary");
</script>

<template>
  <GlassPanel class="space-y-4">
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 text-sm font-semibold">
          <Network class="h-4 w-4 text-neutral-200" />
          ISP A/B Comparison
        </div>
        <div class="mt-1 text-xs text-neutral-400">Smart toggle to simulate failover (dual-WAN).</div>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl bg-neutral-900/60 px-3 py-2 text-xs font-semibold ring-1 ring-white/10 hover:ring-white/20"
        @click="store.toggleFailover()"
      >
        <ArrowLeftRight class="h-4 w-4" />
        Failover
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <div class="text-xs text-neutral-400">Primary:</div>
      <div class="text-xs font-semibold text-neutral-100">{{ activeLabel }}</div>
      <div class="ml-auto flex items-center gap-2">
        <SeverityPill severity="info" />
        <span class="text-xs text-neutral-400">Charts update via reactive Pinia state.</span>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4">
      <div class="rounded-2xl bg-neutral-900/45 p-3 ring-1 ring-white/5">
        <div class="text-xs font-semibold text-neutral-200">Latency (ms)</div>
        <component :is="ApexChart" :options="{ ...chartBase, colors }" :series="latencySeries" height="180" />
      </div>

      <div class="rounded-2xl bg-neutral-900/45 p-3 ring-1 ring-white/5">
        <div class="text-xs font-semibold text-neutral-200">Throughput (Mbps)</div>
        <component :is="ApexChart" :options="{ ...chartBase, colors }" :series="throughputSeries" height="180" />
      </div>
    </div>
  </GlassPanel>
</template>
