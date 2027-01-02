export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  // 自分用なのでサーバー側での画面描画は使わない
  ssr: false,
  css: [
    '@fontsource/zen-kaku-gothic-new/400.css',
    '@fontsource/zen-kaku-gothic-new/500.css',
    '@fontsource/zen-kaku-gothic-new/700.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
  ],
  app: {
    head: {
      title: 'oakleaf',
      htmlAttrs: { lang: 'ja' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },
  telemetry: false,
  typescript: { strict: true },
})
