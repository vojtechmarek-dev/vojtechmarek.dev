import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [
        sveltekit({
            // Consult https://svelte.dev/docs/kit/integrations#vitePreprocess
            // for more information about preprocessors
            preprocess: vitePreprocess(),
            inspector: true,
            // adapter-auto detects the platform the site is deployed to (Vercel).
            // See https://svelte.dev/docs/kit/adapters for more information about adapters.
            adapter: adapter()
        })
    ],
    test: {
        include: ['src/**/*.{test,spec}.{js,ts}']
    }
});
