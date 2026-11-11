import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { api, ApiError, ensureCsrf } from '@/api/client'
import type { User } from '@/api/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const checked = ref(false)

  const isAuthenticated = computed(() => user.value !== null)

  /** Revisa si ya hay una sesión abierta (se llama una vez al arrancar). */
  async function fetchMe(): Promise<void> {
    try {
      await ensureCsrf()
      user.value = await api.get<User>('/auth/me/')
    } catch (err) {
      user.value = null
      const isAnonymous = err instanceof ApiError && (err.status === 401 || err.status === 403)
      if (!isAnonymous) console.error(err)
    } finally {
      checked.value = true
    }
  }

  async function login(username: string, password: string): Promise<void> {
    user.value = await api.post<User>('/auth/login/', { username, password })
  }

  async function logout(): Promise<void> {
    await api.post('/auth/logout/')
    user.value = null
  }

  return { user, checked, isAuthenticated, fetchMe, login, logout }
})
