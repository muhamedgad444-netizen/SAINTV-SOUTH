import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:4000';
  const proxy = {
    '/api': {
      target: apiProxyTarget,
      changeOrigin: true
    }
  };

  return {
    plugins: [react()],
    server: {
      port: 8765,
      strictPort: true,
      proxy
    },
    preview: {
      port: 8765,
      strictPort: true,
      proxy
    }
  };
});
