import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    build: {
        // MUI is large; pages and charts are split out with React.lazy, so the core bundle is ~210 kB gzipped
        chunkSizeWarningLimit: 800,
    },
    server: {
        port: 5173,
        // In development, send /api requests to the Laravel server (php artisan serve).
        // This avoids CORS while developing. In production set VITE_API_URL instead.
        proxy: {
            '/api': 'http://127.0.0.1:8000',
        },
    },
});
