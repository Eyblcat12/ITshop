import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Khi chạy dev, các request /api, /uploads, /images được chuyển tiếp sang backend (cổng 5000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
      '/images': 'http://localhost:5000',
    },
  },
});
