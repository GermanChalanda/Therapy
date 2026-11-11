<script setup lang="ts">
import { mdiAccountOutline, mdiClockOutline, mdiStethoscope } from '@mdi/js'
import { computed, ref } from 'vue'

import { REGIONS, SCALES_V1 } from '@/data/scalesCatalog'

const region = ref<string | null>(null)

const scales = computed(() =>
  region.value ? SCALES_V1.filter((s) => s.regions.includes(region.value!)) : SCALES_V1,
)
</script>

<template>
  <div class="page">
    <header class="mb-4">
      <h1 class="t-display">Escalas</h1>
      <p class="t-body-sm t-soft mt-1">
        Elige la zona y te sugerimos las escalas que aplican. Se aplican aparte de la historia
        clínica, solo cuando el caso lo pide.
      </p>
    </header>

    <v-chip-group v-model="region" selected-class="v-chip--selected" column class="mb-4">
      <v-chip v-for="r in REGIONS" :key="r" :value="r" variant="outlined" class="chip-selectable">
        {{ r }}
      </v-chip>
    </v-chip-group>

    <div class="scale-grid">
      <v-card v-for="s in scales" :key="s.code" class="pa-5 d-flex flex-column">
        <div class="t-eyebrow t-muted">{{ s.regions.join(' · ') }}</div>
        <h2 class="t-title-lg mt-1">{{ s.name }}</h2>
        <p class="t-body-sm t-soft mt-2 flex-grow-1">{{ s.purpose }}</p>
        <div class="d-flex flex-wrap ga-3 mt-4 t-body-sm t-muted">
          <span class="d-inline-flex align-center ga-1">
            <v-icon :icon="mdiClockOutline" size="16" />~{{ s.minutes }} min
          </span>
          <span class="d-inline-flex align-center ga-1">
            <v-icon :icon="s.selfReported ? mdiAccountOutline : mdiStethoscope" size="16" />
            {{ s.selfReported ? 'La contesta el paciente' : 'La aplica la fisio' }}
          </span>
        </div>
        <v-btn color="primary" variant="tonal" class="mt-4" disabled>Aplicar · fase 2</v-btn>
      </v-card>
    </div>
  </div>
</template>

<style scoped>
.scale-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
}
</style>
