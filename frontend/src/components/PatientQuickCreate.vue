<script setup lang="ts">
/**
 * Alta rápida de paciente: solo lo mínimo (PLAN_PROYECTO.md §4.1).
 * El resto de la historia clínica se llena después, en la ficha.
 * Teléfono: hoja inferior. Laptop: diálogo.
 */
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { VBottomSheet, VDialog } from 'vuetify/components'

import { ApiError } from '@/api/client'
import { useCreatePatient } from '@/api/patients'

const open = defineModel<boolean>({ required: true })

const { mdAndUp } = useDisplay()
const router = useRouter()
const create = useCreatePatient()

const form = reactive({ first_name: '', last_name: '', mobile_phone: '', chief_complaint: '' })
const errors = ref<Record<string, string[]>>({})
const generalError = ref('')
const createdFolio = ref('')
const snackbar = ref(false)

const required = (v: string) => !!v.trim() || 'Escribe al menos el nombre'
const canSave = computed(() => form.first_name.trim().length > 0 && !create.isPending.value)

watch(open, (isOpen) => {
  if (isOpen) {
    Object.assign(form, { first_name: '', last_name: '', mobile_phone: '', chief_complaint: '' })
    errors.value = {}
    generalError.value = ''
  }
})

async function save() {
  if (!canSave.value) return
  errors.value = {}
  generalError.value = ''
  try {
    const patient = await create.mutateAsync({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      mobile_phone: form.mobile_phone.trim(),
      chief_complaint: form.chief_complaint.trim(),
    })
    open.value = false
    createdFolio.value = patient.folio
    snackbar.value = true
    await router.push({ name: 'patient', params: { id: patient.id } })
  } catch (err) {
    if (err instanceof ApiError && err.status === 400) errors.value = err.fieldErrors
    else generalError.value = err instanceof Error ? err.message : 'No se pudo guardar.'
  }
}
</script>

<template>
  <component
    :is="mdAndUp ? VDialog : VBottomSheet"
    v-model="open"
    :max-width="mdAndUp ? 520 : undefined"
  >
    <v-card class="pa-2">
      <v-card-item>
        <div class="t-eyebrow t-muted">Alta rápida</div>
        <v-card-title class="t-title-lg px-0">Nuevo paciente</v-card-title>
        <v-card-subtitle class="px-0 t-body-sm">
          Solo lo básico. El folio se asigna solo y la historia clínica se llena después.
        </v-card-subtitle>
      </v-card-item>

      <v-card-text>
        <v-form @submit.prevent="save">
          <v-text-field
            v-model="form.first_name"
            label="Nombre(s)"
            autofocus
            autocomplete="off"
            :rules="[required]"
            :error-messages="errors.first_name"
          />
          <v-text-field
            v-model="form.last_name"
            label="Apellidos"
            autocomplete="off"
            :error-messages="errors.last_name"
          />
          <v-text-field
            v-model="form.mobile_phone"
            label="Celular (WhatsApp)"
            type="tel"
            inputmode="tel"
            placeholder="656 123 4567"
            :error-messages="errors.mobile_phone"
          />
          <v-text-field
            v-model="form.chief_complaint"
            label="Motivo de consulta"
            placeholder="Ej. dolor de rodilla derecha"
            :error-messages="errors.chief_complaint"
          />
          <v-alert
            v-if="generalError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-2"
            :text="generalError"
          />
          <div class="d-flex justify-end ga-2 mt-2">
            <v-btn variant="text" @click="open = false">Cancelar</v-btn>
            <v-btn color="primary" type="submit" :loading="create.isPending.value" :disabled="!canSave">
              Guardar
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </component>

  <v-snackbar v-model="snackbar" color="secondary" timeout="3500" location="top">
    Paciente creado · <span class="t-num">{{ createdFolio }}</span>
  </v-snackbar>
</template>
