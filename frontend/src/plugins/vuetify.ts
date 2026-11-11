import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { es } from 'vuetify/locale'
import 'vuetify/styles'

import { colors } from '@/theme/tokens'

export default createVuetify({
  locale: { locale: 'es', messages: { es } },
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  theme: {
    defaultTheme: 'therapy',
    themes: {
      therapy: {
        dark: false,
        colors: { ...colors },
        variables: {
          'border-color': colors.outline,
          'border-opacity': 1,
          'high-emphasis-opacity': 1,
          'medium-emphasis-opacity': 0.78,
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', variant: 'flat' },
    VCard: { rounded: 'xl', variant: 'flat', border: true },
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VChip: { rounded: 'pill' },
    VDialog: { maxWidth: 560 },
    VList: { bgColor: 'transparent' },
  },
})
