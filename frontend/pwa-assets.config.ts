import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Genera favicon, apple-touch-icon e íconos PWA a partir de public/logo.svg.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#934D56' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#934D56' } },
  },
  images: ['public/logo.svg'],
})
