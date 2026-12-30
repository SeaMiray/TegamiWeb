import {defineConfig} from 'astro/config'
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || (process.env.PAGES_BASE ? 'https://seamiray.github.io' : 'https://tegamiweb.pages.dev'),
  base: process.env.PAGES_BASE || '/',
  devToolbar: {enabled:false}
})
