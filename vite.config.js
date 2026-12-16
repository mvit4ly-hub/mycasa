import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// "--mode demo" produce un solo file HTML con dati di prova, senza Firebase.
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'
  const ver = (process.env.GITHUB_SHA || 'locale').slice(0, 7)
  return {
    define: { __VER__: JSON.stringify(ver) },
    base: './',
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    plugins: demo ? [viteSingleFile(), { name: 'no-links', transformIndexHtml: { order: 'pre', handler: h => h.replace(/<link [^>]*>\n/g, '') } }] : [{ name: 'versione', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ v: ver }) }) } }],
    publicDir: demo ? false : 'public',
    resolve: { alias: { '#entry': demo ? '/src/demo.jsx' : '/src/live.jsx' } },
    build: { outDir: demo ? 'dist-demo' : 'dist', chunkSizeWarningLimit: 1200 },
  }
})
