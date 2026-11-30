<script setup lang="ts">
import { TRACES, type NomIcone } from './icones';

defineProps<{ nom: NomIcone }>();
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="TRACES[nom]" />
  </svg>
</template>
