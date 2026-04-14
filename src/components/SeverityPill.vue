<script setup lang="ts">
import type { Severity } from "@/types/network";

const props = defineProps<{
  severity: Severity;
}>();

const cls =
  props.severity === "critical"
    ? "bg-rose-600/20 text-rose-200 ring-1 ring-rose-500/40"
    : props.severity === "warning"
      ? "bg-amber-400/15 text-amber-100 ring-1 ring-amber-400/35"
      : "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-500/30";
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase"
    :class="cls"
  >
    {{ severity }}
  </span>
</template>

