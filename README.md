# vojtechmarek.dev

Source of [vojtechmarek.dev](https://vojtechmarek.dev), the personal website of Vojtěch Marek. It is built with [SvelteKit](https://svelte.dev/docs/kit), TypeScript and Sass, prerendered to static pages and hosted on [Vercel](https://vercel.com).

| Page           | What is there                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `/`            | Introduction and projects, under a sky where the sun and moon follow your clock                |
| `/resume`      | Work experience and skills                                                                     |
| `/goodies`     | Small tools and toys: work hours in a month, the current week number, a reaction game and more |
| `/goodies/sky` | Simulator of the sky from the home page: pick a date and time, or jump to a phase of the moon  |

## Getting started

You need npm 11 or newer and Node.js 22 (22.17 or newer), 24 or 26. Installation fails on other versions.

```bash
npm install
npm run dev
```

The site then runs at [localhost:5173](http://localhost:5173) and reloads as you edit.

## Commands

| Command             | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `npm run dev`       | Starts the development server                                          |
| `npm run build`     | Builds the site for production                                         |
| `npm run preview`   | Serves the production build at [localhost:4173](http://localhost:4173) |
| `npm run check`     | Checks types in TypeScript and Svelte files                            |
| `npm run lint`      | Checks formatting (Prettier) and code (ESLint)                         |
| `npm run format`    | Formats all files with Prettier                                        |
| `npm run test:unit` | Runs unit tests (Vitest) and reruns them on changes                    |
| `npm test`          | Builds the site and runs browser tests (Playwright)                    |

Browser tests need Playwright's browser. Install it once, and again after Playwright is updated:

```bash
npx playwright install chromium
```

## Project structure

```
src/
├── routes/          Pages
└── lib/
    ├── components/  Svelte components, from the smallest (atoms) through molecules to whole sections (organisms)
    ├── data/        Content: projects, work experience, holidays, page metadata
    ├── icons/       Icons as Svelte components
    ├── scss/        Themes, typography and shared mixins
    ├── stores/      State shared between components
    └── utils/       Dates, moon phases and the position of the sun and moon, with unit tests next to them
tests/               Browser tests
static/              Files served as they are, such as images and favicons
```

Import from `src/lib` with `#lib` and include the file extension. In Sass, name the module too:

```ts
import { getMoonPhase } from '#lib/utils/moon-phase.ts';
```

```scss
@use '#lib/scss/_breakpoints.scss' as breakpoints;
```

To change the projects or the resume, edit [src/lib/data/work-experiences.ts](src/lib/data/work-experiences.ts).

## Svelte DevTools

The development server includes [Svelte DevTools](https://github.com/sveltejs/vite-devtools-svelte), which are left out of production builds. Click the small round handle in the bottom left corner of the page to open them. The first time, they ask for a code, which the server prints in the terminal.

After that you can also use the Svelte Inspector: press <kbd>Alt</kbd>+<kbd>X</kbd> and click anything on the page to open its component in your editor.

## Deployment

SvelteKit's [adapter-auto](https://svelte.dev/docs/kit/adapter-auto) detects Vercel during the build, so it needs no configuration. Vercel chooses the Node.js version from `engines` in [package.json](package.json).

## License

[GNU General Public License v3.0](LICENSE)
