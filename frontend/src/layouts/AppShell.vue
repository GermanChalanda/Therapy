<script setup lang="ts">
/**
 * Estructura de la app:
 * - Teléfono (< md): barra inferior y botón flotante ➕.
 * - Laptop (≥ md): menú lateral fijo.
 */
import { mdiLogout, mdiPlus } from '@mdi/js'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

import BrandMark from '@/components/BrandMark.vue'
import PatientQuickCreate from '@/components/PatientQuickCreate.vue'
import { APP_NAME } from '@/config'
import { NAV_ITEMS } from '@/router'
import { useAuthStore } from '@/stores/auth'

const { mdAndUp } = useDisplay()
const auth = useAuthStore()
const router = useRouter()

const quickCreateOpen = ref(false)

async function logout() {
  await auth.logout()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <v-navigation-drawer v-if="mdAndUp" permanent width="256" class="shell-drawer">
    <div class="drawer-brand">
      <BrandMark :size="36" />
      <span class="t-display drawer-brand__name">{{ APP_NAME }}</span>
    </div>

    <div class="px-3 pb-3">
      <v-btn block color="primary" :prepend-icon="mdiPlus" @click="quickCreateOpen = true">
        Nuevo paciente
      </v-btn>
    </div>

    <v-list nav class="px-3">
      <v-list-item
        v-for="item in NAV_ITEMS"
        :key="item.name"
        :to="{ name: item.name }"
        :prepend-icon="item.icon"
        :title="item.label"
        rounded="lg"
        active-class="nav-active"
        :exact="item.name === 'today'"
      />
    </v-list>

    <template #append>
      <v-divider />
      <div class="drawer-user">
        <v-avatar color="rose-tint" size="36">
          <span class="text-primary">{{ auth.user?.display_name?.charAt(0).toUpperCase() }}</span>
        </v-avatar>
        <div class="drawer-user__name t-body-sm">{{ auth.user?.display_name }}</div>
        <v-btn
          :icon="mdiLogout"
          variant="text"
          size="small"
          aria-label="Cerrar sesión"
          @click="logout"
        />
      </div>
    </template>
  </v-navigation-drawer>

  <v-main>
    <router-view />
  </v-main>

  <template v-if="!mdAndUp">
    <v-fab
      app
      appear
      location="bottom end"
      color="primary"
      :icon="mdiPlus"
      aria-label="Nuevo paciente"
      class="shell-fab"
      @click="quickCreateOpen = true"
    />
    <v-bottom-navigation grow class="shell-bottom-nav" height="64" color="primary">
      <v-btn
        v-for="item in NAV_ITEMS"
        :key="item.name"
        :to="{ name: item.name }"
        :exact="item.name === 'today'"
      >
        <v-icon :icon="item.icon" />
        <span class="t-body-sm">{{ item.label }}</span>
      </v-btn>
    </v-bottom-navigation>
  </template>

  <PatientQuickCreate v-model="quickCreateOpen" />
</template>

<style scoped>
.shell-drawer {
  border-right: 1px solid rgb(var(--v-theme-outline));
}

.drawer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 20px 20px;
}

.drawer-brand__name {
  font-size: 28px;
  color: rgb(var(--v-theme-primary));
}

:deep(.nav-active) {
  background: rgb(var(--v-theme-rose-tint));
  color: rgb(var(--v-theme-primary));
}

:deep(.nav-active .v-list-item__overlay) {
  opacity: 0;
}

.drawer-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
}

.drawer-user__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shell-bottom-nav {
  border-top: 1px solid rgb(var(--v-theme-outline));
  box-shadow: var(--shadow-1);
}

.shell-bottom-nav :deep(.v-btn) {
  min-width: 0;
  padding-inline: 4px;
}

.shell-bottom-nav :deep(.v-btn--active .v-icon) {
  background: rgb(var(--v-theme-rose-tint));
  border-radius: 999px;
  width: 56px;
  height: 28px;
  padding: 2px 16px;
  box-sizing: content-box;
  margin-block: -2px;
}

.shell-fab {
  margin-bottom: 72px;
}
</style>
