import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		proxy: {
			'/admin/api': {
				target: 'http://127.0.0.1:8001',
				changeOrigin: true
			}
		}
	}
});
