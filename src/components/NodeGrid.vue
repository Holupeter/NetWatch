<script setup lang="ts">
import { computed } from "vue";

import NodeCard from "@/components/NodeCard.vue";
import { useNetworkStore } from "@/stores/network";

const store = useNetworkStore();

const sortedNodes = computed(() => {
  const priority = (status: string) => (status === "down" ? 0 : status === "degraded" ? 1 : 2);
  return [...store.nodes].sort((a, b) => priority(a.status) - priority(b.status));
});
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-5">
    <div class="lg:col-span-3">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NodeCard v-for="node in sortedNodes" :key="node.id" :node="node" />
      </div>
    </div>
    <div class="lg:col-span-2">
      <slot name="side" />
    </div>
  </div>
</template>

