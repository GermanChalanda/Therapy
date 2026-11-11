<script setup lang="ts">
import { mdiCellphoneArrowDown, mdiLogout, mdiShieldAccountOutline } from '@mdi/js'
import { useRouter } from 'vue-router'

import { APP_NAME } from '@/config'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const version = import.meta.env.VITE_APP_VERSION ?? '0.1.0'

async function logout() {
  await auth.logout()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <div class="page">
    <header class="mb-4">
      <h1 class="t-display">Ajustes</h1>
    </header>

    <v-card class="mb-4">
      <v-list lines="two">
        <v-list-item :prepend-icon="mdiShieldAccountOutline" :title="auth.user?.display_name">
          <template #subtitle>{{ auth.user?.email || auth.user?.username }}</template>
        </v-list-item>
        <v-divider />
        <v-list-item
          :prepend-icon="mdiCellphoneArrowDown"
          title="Instalar en el teléfono"
          subtitle="En el navegador, toca Compartir → Agregar a inicio (iPhone) o el menú ⋮ → Instalar app (Android)."
        />
        <v-divider />
        <v-list-item :prepend-icon="mdiLogout" title="Cerrar sesión" @click="logout" />
      </v-list>
    </v-card>

    <p class="t-body-sm t-muted text-center">{{ APP_NAME }} · versión {{ version }}</p>
  </div>
</template>
