<script setup lang="ts">
import { mdiEyeOffOutline, mdiEyeOutline } from '@mdi/js'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BrandMark from '@/components/BrandMark.vue'
import { APP_NAME } from '@/config'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  if (!username.value || !password.value) return
  loading.value = true
  error.value = ''
  try {
    await auth.login(username.value, password.value)
    const next = typeof route.query.next === 'string' ? route.query.next : '/'
    await router.replace(next.startsWith('/') ? next : '/')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'No se pudo iniciar sesión.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-main class="login">
    <div class="login__panel">
      <div class="login__brand">
        <BrandMark :size="56" />
        <h1 class="t-display login__name">{{ APP_NAME }}</h1>
        <p class="t-body-sm t-soft">Tu consultorio, en el bolsillo.</p>
      </div>

      <v-card class="pa-6">
        <v-form @submit.prevent="submit">
          <v-text-field
            v-model="username"
            label="Usuario"
            autocomplete="username"
            autocapitalize="none"
            autofocus
          />
          <v-text-field
            v-model="password"
            label="Contraseña"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            :append-inner-icon="showPassword ? mdiEyeOffOutline : mdiEyeOutline"
            @click:append-inner="showPassword = !showPassword"
          />
          <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
            :text="error"
          />
          <v-btn
            type="submit"
            color="primary"
            block
            size="large"
            :loading="loading"
            :disabled="!username || !password"
          >
            Entrar
          </v-btn>
        </v-form>
      </v-card>
    </div>
  </v-main>
</template>

<style scoped>
.login {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: rgb(var(--v-theme-background));
}

.login__panel {
  width: 100%;
  max-width: 400px;
  margin-inline: auto;
}

.login__brand {
  text-align: center;
  margin-bottom: 24px;
  display: grid;
  justify-items: center;
  gap: 8px;
}

.login__name {
  font-size: 44px;
  color: rgb(var(--v-theme-primary));
}
</style>
