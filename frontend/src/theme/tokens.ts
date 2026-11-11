/**
 * Fuente única de color de la app. Ver docs/design/DESIGN_SYSTEM.md.
 *
 * Vuetify publica cada color como `--v-theme-<nombre>` (en formato "r,g,b"),
 * así que en CSS se usa `rgb(var(--v-theme-rose-tint))`.
 */
export const colors = {
  // Base
  background: '#F5EFEB', // canvas (beige)
  surface: '#FBF8F5', // tarjetas, papel sobre el beige
  'surface-light': '#EDE4DE', // botones secundarios, zonas agrupadas
  outline: '#E2D6CF', // líneas finas
  'on-background': '#2F4156', // ink (navy)
  'on-surface': '#2F4156',
  'ink-soft': '#5C6675',
  'ink-muted': '#7A7F88',

  // Marca
  primary: '#934D56', // vino: la acción principal
  'primary-darken-1': '#7A3E47',
  secondary: '#35445B', // navy
  rose: '#BA9796', // solo decorativo
  'rose-tint': '#F1E6E5',
  sage: '#A3A57E', // solo decorativo
  olive: '#606757',
  teal: '#567C8D',
  sky: '#C8D9E6',

  // Estados (suaves)
  success: '#606757',
  'success-tint': '#E9EADD',
  warning: '#A8712F',
  'warning-tint': '#F6EBDD',
  error: '#A63D40',
  'error-tint': '#F5E1E1',
  info: '#567C8D',
  'info-tint': '#E3ECF2',

  // Escala EVA
  'eva-low': '#8E9A6B',
  'eva-mid': '#C9A063',
  'eva-high': '#934D56',
} as const

/** Color del tramo EVA para un valor 0–10. */
export function evaColor(value: number): string {
  if (value <= 3) return colors['eva-low']
  if (value <= 6) return colors['eva-mid']
  return colors['eva-high']
}
