import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@shared": fileURLToPath(new URL("../shared", import.meta.url)) },
  },
  server: {
    port: 5173,
    host: true,
    // No WSL, pastas do Windows (/mnt/c/...) não avisam quando um arquivo muda: verifica por polling.
    watch: { usePolling: process.cwd().startsWith("/mnt/") },
    proxy: {
      "/socket.io": { target: "http://localhost:3001", ws: true },
    },
  },
});
