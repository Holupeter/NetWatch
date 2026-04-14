<script setup lang="ts">
import { X } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import { useNetworkStore } from "@/stores/network";

const store = useNetworkStore();
const closeButton = ref<HTMLButtonElement | null>(null);

const open = computed(() => Boolean(store.criticalAlert));
const affectedNames = computed(() => {
  if (!store.criticalAlert) return [];
  const ids = new Set(store.criticalAlert.affectedNodeIds);
  return store.nodes.filter((n) => ids.has(n.id)).map((n) => n.name);
});

const onKeydown = (ev: KeyboardEvent) => {
  if (!open.value) return;
  if (ev.key === "Escape") store.dismissCriticalAlert();
};

const syncBodyScroll = () => {
  document.body.style.overflow = open.value ? "hidden" : "";
};

watch(open, () => {
  syncBodyScroll();
  if (open.value) requestAnimationFrame(() => closeButton.value?.focus());
});

onMounted(() => {
  syncBodyScroll();
  window.addEventListener("keydown", onKeydown);
});
onUnmounted(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="store.criticalAlert"
      class="fixed inset-0 z-[100] grid place-items-center bg-black/70 px-4 py-6"
      role="dialog"
      aria-modal="true"
      :aria-label="store.criticalAlert.title"
    >
      <div class="w-full max-w-lg rounded-3xl bg-neutral-950/90 p-5 ring-1 ring-rose-500/45 backdrop-blur">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-sm font-semibold text-rose-100">{{ store.criticalAlert.title }}</div>
            <div class="mt-1 text-xs text-neutral-300">{{ store.criticalAlert.details }}</div>
          </div>
          <button
            ref="closeButton"
            type="button"
            class="rounded-xl bg-neutral-900/70 p-2 ring-1 ring-white/10 hover:ring-white/20"
            @click="store.dismissCriticalAlert()"
          >
            <X class="h-4 w-4 text-neutral-100" />
          </button>
        </div>

        <div class="mt-4 rounded-2xl bg-rose-600/10 p-4 ring-1 ring-rose-500/25">
          <div class="text-xs font-semibold text-rose-100">Affected</div>
          <ul class="mt-2 space-y-1 text-xs text-neutral-200">
            <li v-for="name in affectedNames" :key="name">• {{ name }}</li>
          </ul>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div class="text-[11px] text-neutral-500">
            {{ new Date(store.criticalAlert.ts).toLocaleString() }}
          </div>
          <button
            type="button"
            class="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
            @click="store.dismissCriticalAlert()"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

