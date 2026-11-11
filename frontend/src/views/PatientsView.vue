<script setup lang="ts">
import { mdiChevronRight, mdiMagnify } from '@mdi/js'
import { refDebounced } from '@vueuse/core'
import { ref } from 'vue'

import { usePatientList } from '@/api/patients'
import { PATIENT_STATUS_LABEL, type PatientStatus } from '@/api/types'

const search = ref('')
const debouncedSearch = refDebounced(search, 250)
const status = ref<PatientStatus | ''>('activo')

const { data, isPending, isError, error } = usePatientList(debouncedSearch, status)

const filters: { value: PatientStatus | ''; label: string }[] = [
  { value: 'activo', label: 'Activos' },
  { value: 'pausa', label: 'En pausa' },
  { value: 'alta', label: 'Alta' },
  { value: '', label: 'Todos' },
]

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')
}
</script>

<template>
  <div class="page">
    <header class="mb-4">
      <h1 class="t-display">Pacientes</h1>
    </header>

    <v-text-field
      v-model="search"
      :prepend-inner-icon="mdiMagnify"
      placeholder="Buscar por nombre, folio, teléfono o motivo"
      hide-details
      clearable
      class="mb-3"
      bg-color="surface"
    />

    <v-chip-group v-model="status" mandatory selected-class="v-chip--selected" class="mb-3">
      <v-chip
        v-for="f in filters"
        :key="f.label"
        :value="f.value"
        variant="outlined"
        class="chip-selectable"
      >
        {{ f.label }}
      </v-chip>
    </v-chip-group>

    <v-alert v-if="isError" type="error" variant="tonal" :text="error?.message" class="mb-4" />

    <v-card v-else-if="isPending" class="pa-2">
      <v-skeleton-loader v-for="i in 4" :key="i" type="list-item-avatar-two-line" />
    </v-card>

    <v-card v-else-if="!data?.results.length" class="pa-6">
      <v-empty-state
        :title="search ? 'Sin resultados' : 'Aún no hay pacientes aquí'"
        :text="
          search
            ? 'Prueba con otro nombre, folio o teléfono.'
            : 'Agrega el primero con el botón ➕ Nuevo paciente.'
        "
      />
    </v-card>

    <v-card v-else>
      <v-list lines="two" class="py-0">
        <template v-for="(p, i) in data.results" :key="p.id">
          <v-divider v-if="i > 0" />
          <v-list-item :to="{ name: 'patient', params: { id: p.id } }" class="py-3">
            <template #prepend>
              <v-avatar color="rose-tint" size="44">
                <span class="text-primary">{{ initials(p.full_name) }}</span>
              </v-avatar>
            </template>
            <v-list-item-title class="t-title">{{ p.full_name }}</v-list-item-title>
            <v-list-item-subtitle class="t-body-sm">
              <span class="t-num">{{ p.folio }}</span>
              <template v-if="p.chief_complaint"> · {{ p.chief_complaint }}</template>
            </v-list-item-subtitle>
            <template #append>
              <v-chip
                v-if="status === ''"
                size="small"
                variant="tonal"
                :color="p.status === 'alta' ? 'success' : p.status === 'pausa' ? 'warning' : 'primary'"
                class="mr-2"
              >
                {{ PATIENT_STATUS_LABEL[p.status] }}
              </v-chip>
              <v-icon :icon="mdiChevronRight" class="t-muted" />
            </template>
          </v-list-item>
        </template>
      </v-list>
    </v-card>
  </div>
</template>
