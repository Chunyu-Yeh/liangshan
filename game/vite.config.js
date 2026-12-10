import {defineConfig} from 'vite';
export default defineConfig({
  base: './',
  define: {__DEBUG__: JSON.stringify(process.env.VITE_DEBUG === '1')},
  build: {outDir: '../dist', emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 1200,
    rollupOptions: {output: {manualChunks: {three: ['three'], peer: ['peerjs']}}}}
});
