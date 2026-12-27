import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleGetRegistrations, handlePostRegister } from './server/api/register';

function marinaApiPlugin(): Plugin {
  return {
    name: 'marina-tower-api',
    configureServer(server) {
      server.middlewares.use('/api/registrations', (req, res) => {
        void handleGetRegistrations(req, res);
      });
      server.middlewares.use('/api/register', (req, res) => {
        void handlePostRegister(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), marinaApiPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
