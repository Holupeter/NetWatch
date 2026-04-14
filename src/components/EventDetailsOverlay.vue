<script setup lang="ts">
import { X } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import type { EventLogItem } from "@/types/network";

const props = defineProps<{
  item: EventLogItem | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const open = computed(() => Boolean(props.item));
const closeButton = ref<HTMLButtonElement | null>(null);

const onKeydown = (ev: KeyboardEvent) => {
  if (!open.value) return;
  if (ev.key === "Escape") emit("close");
};

watch(open, () => {
  if (open.value) requestAnimationFrame(() => closeButton.value?.focus());
});

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="item"
      class="fixed inset-0 z-[90] grid place-items-center bg-black/70 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="Event details"
      @click.self="emit('close')"
    >
      <div class="w-full max-w-xl rounded-3xl bg-neutral-950/90 p-5 ring-1 ring-white/10 backdrop-blur">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-sm font-semibold text-neutral-100">Event Details</div>
            <div class="mt-1 text-xs text-neutral-400">
              {{ new Date(item.ts).toLocaleString() }}
            </div>
          </div>
          <button
            ref="closeButton"
            type="button"
            class="rounded-xl bg-neutral-900/70 p-2 ring-1 ring-white/10 hover:ring-white/20"
            @click="emit('close')"
          >
            <X class="h-4 w-4 text-neutral-100" />
          </button>
        </div>

        <div class="mt-4 grid gap-3">
          <div class="rounded-2xl bg-neutral-900/45 p-4 ring-1 ring-white/5">
            <div class="text-[11px] font-semibold tracking-wide text-neutral-400 uppercase">Severity</div>
            <div class="mt-1 text-sm font-semibold text-neutral-100">{{ item.severity }}</div>
          </div>
          <div class="rounded-2xl bg-neutral-900/45 p-4 ring-1 ring-white/5">
            <div class="text-[11px] font-semibold tracking-wide text-neutral-400 uppercase">Source</div>
            <div class="mt-1 text-sm font-semibold text-neutral-100">{{ item.source }}</div>
          </div>
          <div class="rounded-2xl bg-neutral-900/45 p-4 ring-1 ring-white/5">
            <div class="text-[11px] font-semibold tracking-wide text-neutral-400 uppercase">Message</div>
            <div class="mt-2 text-sm leading-relaxed text-neutral-200 whitespace-pre-wrap">
              {{ item.message }}
            </div>
          </div>
        </div>

        <div class="mt-4 flex justify-end">
          <button
            type="button"
            class="rounded-xl bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-950 hover:bg-white"
            @click="emit('close')"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

