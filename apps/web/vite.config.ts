import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:47831',
        changeOrigin: true,
        // The API only accepts its own origin. Drop it for this dev server's own requests only.
        configure: (proxy) =>
          proxy.on('proxyReq', (proxyReq, req) => {
            if (req.headers.origin === `http://${req.headers.host}`) proxyReq.removeHeader('origin');
          }),
      },
    },
  },
});
