<script setup lang="ts">
import { mdiAccountHeartOutline, mdiCalendarBlankOutline, mdiWhatsapp } from '@mdi/js'
import { computed } from 'vue'

import { usePatientList } from '@/api/patients'
import { greeting, todayLabel } from '@/composables/useGreeting'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const firstName = computed(() => auth.user?.first_name || auth.user?.display_name || '')

const { data: patients } = usePatientList('', 'activo')
const activeCount = computed(() => patients.value?.count ?? 0)
</script>

<template>
  <div class="page">
    <header class="mb-6">
      <div class="t-eyebrow t-muted text-capitalize">{{ todayLabel() }}</div>
      <h1 class="t-display mt-1">{{ greeting() }}, {{ firstName }}</h1>
    </header>

    <div class="today-grid">
      <v-card class="pa-5 today-agenda">
        <div class="d-flex align-center ga-2 mb-3">
          <v-icon :icon="mdiCalendarBlankOutline" color="primary" />
          <h2 class="t-title">Citas de hoy</h2>
        </div>
        <v-empty-state
          class="today-empty"
          title="La agenda llega en la fase 1"
          text="Aquí verás las citas del día con botones para marcar la llegada, iniciar la sesión y mandar WhatsApp."
        />
      </v-card>

      <v-card class="pa-5" :to="{ name: 'patients' }">
        <div class="d-flex align-center ga-2 mb-2">
          <v-icon :icon="mdiAccountHeartOutline" color="primary" />
          <h2 class="t-title">Pacientes activos</h2>
        </div>
        <div class="t-display t-num stat">{{ activeCount }}</div>
        <div class="t-body-sm t-soft">Ver todos →</div>
      </v-card>

      <v-card class="pa-5 tile-sage">
        <div class="d-flex align-center ga-2 mb-2">
          <v-icon :icon="mdiWhatsapp" color="olive" />
          <h2 class="t-title">Recordatorios de mañana</h2>
        </div>
        <p class="t-body-sm t-soft">
          Cuando haya citas, aquí estará la lista para mandar todos los recordatorios en un minuto.
        </p>
      </v-card>
    </div>
  </div>
</template>

<style scoped>
.today-grid {
  display: grid;
  gap: 16px;
}

@media (min-width: 840px) {
  .today-grid {
    grid-template-columns: 2fr 1fr;
  }

  .today-agenda {
    grid-row: span 2;
  }
}

.stat {
  font-size: 48px;
  color: rgb(var(--v-theme-primary));
}

.tile-sage {
  background: rgb(var(--v-theme-success-tint));
  border-color: transparent;
}

.today-empty :deep(.v-empty-state__title) {
  font-size: 18px;
  font-weight: 500;
}
</style>
