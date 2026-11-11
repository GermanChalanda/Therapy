<script setup lang="ts">
/**
 * Marca provisional de la app: un arco (puerta del consultorio) con una
 * figura en movimiento. Es un diseño propio; ver docs/design/DESIGN_SYSTEM.md.
 */
withDefaults(defineProps<{ size?: number; color?: string }>(), {
  size: 40,
  color: 'rgb(var(--v-theme-primary))',
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    role="img"
    aria-hidden="true"
    :style="{ color }"
  >
    <path
      d="M18 52V28a14 14 0 0 1 28 0v24"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
    <circle cx="32" cy="23" r="3.4" fill="currentColor" />
    <path
      d="M32 30c-5 5 5 9 0 14-2.5 2.5-2 5 0 8"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
  </svg>
</template>
