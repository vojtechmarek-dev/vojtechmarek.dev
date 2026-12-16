import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    // The devtools are for the dev server only, builds don't include them
    devtools: { apply: 'serve' },
    plugins: [
        // Includes the Svelte Inspector: press Alt+X and click an element to open its component in the editor.
        // It works once the browser is authorized with the code that the dev server prints (see README).
        svelteDevtools(),
        sveltekit({
            // Consult https://svelte.dev/docs/kit/integrations#vitePreprocess
            // for more information about preprocessors
            preprocess: vitePreprocess(),
            // adapter-auto detects the platform the site is deployed to (Vercel).
            // See https://svelte.dev/docs/kit/adapters for more information about adapters.
            adapter: adapter()
        })
    ],
    test: {
        include: ['src/**/*.{test,spec}.{js,ts}']
    }
});
