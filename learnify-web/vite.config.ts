import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [react(), tailwindcss()],
    optimizeDeps: {
      include: ['lucide-react'],
    },
    server: {
      proxy: {
        '/api': {
          target: env.VITE_PHP_API_TARGET || 'http://localhost',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api(?=\/|$)/, '/Learnify'),
        },
      },
    },
  };
});
