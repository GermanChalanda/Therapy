import {
  mdiAccountHeartOutline,
  mdiCalendarMonthOutline,
  mdiClipboardPulseOutline,
  mdiCogOutline,
  mdiWhiteBalanceSunny,
} from '@mdi/js'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { APP_NAME } from '@/config'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Rutas que se pueden ver sin iniciar sesión. */
    public?: boolean
    title?: string
  }
}

/** Secciones de la navegación principal (barra inferior y menú lateral). */
export const NAV_ITEMS = [
  { name: 'today', label: 'Hoy', icon: mdiWhiteBalanceSunny },
  { name: 'patients', label: 'Pacientes', icon: mdiAccountHeartOutline },
  { name: 'agenda', label: 'Agenda', icon: mdiCalendarMonthOutline },
  { name: 'scales', label: 'Escalas', icon: mdiClipboardPulseOutline },
  { name: 'settings', label: 'Ajustes', icon: mdiCogOutline },
] as const

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: 'Iniciar sesión' },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppShell.vue'),
    children: [
      { path: '', name: 'today', component: () => import('@/views/TodayView.vue'), meta: { title: 'Hoy' } },
      {
        path: 'pacientes',
        name: 'patients',
        component: () => import('@/views/PatientsView.vue'),
        meta: { title: 'Pacientes' },
      },
      {
        path: 'pacientes/:id(\\d+)',
        name: 'patient',
        component: () => import('@/views/PatientDetailView.vue'),
        props: (route) => ({ id: Number(route.params.id) }),
        meta: { title: 'Paciente' },
      },
      {
        path: 'agenda',
        name: 'agenda',
        component: () => import('@/views/AgendaView.vue'),
        meta: { title: 'Agenda' },
      },
      {
        path: 'escalas',
        name: 'scales',
        component: () => import('@/views/ScalesView.vue'),
        meta: { title: 'Escalas' },
      },
      {
        path: 'ajustes',
        name: 'settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { title: 'Ajustes' },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'today' } },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.checked) await auth.fetchMe()

  if (!to.meta.public && !auth.isAuthenticated) {
    return { name: 'login', query: to.fullPath !== '/' ? { next: to.fullPath } : undefined }
  }
  if (to.name === 'login' && auth.isAuthenticated) return { name: 'today' }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
})
