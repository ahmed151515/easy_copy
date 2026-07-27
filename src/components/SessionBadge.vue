<template>
  <span :class="['badge', `badge-${variant}`, customClass]">
    <span v-if="pulse" class="dot-indicator" aria-hidden="true"></span>
    <slot />
  </span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'cyan' | 'emerald' | 'amber' | 'rose';
    pulse?: boolean;
    customClass?: string;
  }>(),
  {
    variant: 'cyan',
    pulse: false,
    customClass: '',
  }
);
</script>
