<script setup lang="ts">
import { mdiArrowLeft, mdiPhoneOutline, mdiWhatsapp } from '@mdi/js'
import { computed, ref } from 'vue'

import { usePatient } from '@/api/patients'
import { PATIENT_STATUS_LABEL } from '@/api/types'
import { fillTemplate, whatsappLink } from '@/composables/useWhatsApp'

const props = defineProps<{ id: number }>()

const { data: patient, isPending, isError, error } = usePatient(() => props.id)

/** Pestañas de la ficha (PLAN_PROYECTO.md §4.1). Se irán llenando por fases. */
interface DetailTab {
  value: string
  label: string
  phase?: string
}
const tabs: DetailTab[] = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'historia', label: 'Historia clínica', phase: 'Fase 1' },
  { value: 'sesiones', label: 'Sesiones', phase: 'Fase 1' },
  { value: 'escalas', label: 'Escalas', phase: 'Fase 2' },
  { value: 'avance', label: 'Avance', phase: 'Fase 2' },
  { value: 'ejercicios', label: 'Ejercicios', phase: 'Fase 3' },
]
const tab = ref('resumen')

const waHello = computed(() =>
  whatsappLink(
    patient.value?.whatsapp_number,
    fillTemplate('Hola {nombre}, ', { nombre: patient.value?.first_name }),
  ),
)

const facts = computed(() => {
  const p = patient.value
  if (!p) return []
  return [
    { label: 'Folio', value: p.folio },
    { label: 'Fecha de ingreso', value: new Date(`${p.admission_date}T00:00`).toLocaleDateString('es-MX') },
    { label: 'Edad', value: p.age !== null ? `${p.age} años` : '—' },
    { label: 'Celular', value: p.mobile_phone || '—' },
    { label: 'Correo', value: p.email || '—' },
    { label: 'Ocupación', value: p.occupation || '—' },
  ]
})
</script>

<template>
  <div class="page">
    <v-btn
      variant="text"
      :prepend-icon="mdiArrowLeft"
      :to="{ name: 'patients' }"
      class="mb-2 ml-n3"
    >
      Pacientes
    </v-btn>

    <v-alert v-if="isError" type="error" variant="tonal" :text="error?.message" />
    <v-skeleton-loader v-else-if="isPending" type="heading, paragraph" />

    <template v-else-if="patient">
      <header class="detail-header mb-4">
        <div>
          <div class="t-eyebrow t-muted t-num">{{ patient.folio }}</div>
          <h1 class="t-display mt-1">{{ patient.full_name }}</h1>
          <div class="d-flex align-center flex-wrap ga-2 mt-2">
            <v-chip size="small" variant="tonal" color="primary">
              {{ PATIENT_STATUS_LABEL[patient.status] }}
            </v-chip>
            <span v-if="patient.chief_complaint" class="t-body-sm t-soft">
              {{ patient.chief_complaint }}
            </span>
          </div>
        </div>
        <div class="d-flex ga-2">
          <v-btn
            v-if="waHello"
            :href="waHello"
            target="_blank"
            rel="noopener"
            color="success"
            variant="tonal"
            :prepend-icon="mdiWhatsapp"
          >
            WhatsApp
          </v-btn>
          <v-btn
            v-if="patient.mobile_phone"
            :href="`tel:${patient.mobile_phone}`"
            variant="tonal"
            :icon="mdiPhoneOutline"
            aria-label="Llamar"
          />
        </div>
      </header>

      <v-tabs v-model="tab" color="primary" show-arrows class="mb-4 detail-tabs">
        <v-tab v-for="t in tabs" :key="t.value" :value="t.value">{{ t.label }}</v-tab>
      </v-tabs>

      <v-window v-model="tab">
        <v-window-item value="resumen">
          <v-card class="pa-5">
            <h2 class="t-title mb-4">Datos de identificación</h2>
            <dl class="facts">
              <div v-for="f in facts" :key="f.label">
                <dt class="t-body-sm t-muted">{{ f.label }}</dt>
                <dd class="t-num">{{ f.value }}</dd>
              </div>
            </dl>
          </v-card>
        </v-window-item>

        <v-window-item v-for="t in tabs.slice(1)" :key="t.value" :value="t.value">
          <v-card class="pa-6">
            <v-empty-state :title="t.label" :text="`Este apartado se construye en la ${t.phase}.`" />
          </v-card>
        </v-window-item>
      </v-window>
    </template>
  </div>
</template>

<style scoped>
.detail-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.detail-tabs {
  border-bottom: 1px solid rgb(var(--v-theme-outline));
}

.facts {
  display: grid;
  gap: 16px 24px;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  margin: 0;
}

.facts dd {
  margin: 2px 0 0;
  font-size: 16px;
}
</style>
