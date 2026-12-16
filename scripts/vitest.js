// Runs Vitest, passing on all arguments.
//
// Windows paths can start with a lowercase drive letter, for example in the terminals of VS Code (d:\project).
// Vitest then loads itself twice, once from d: and once from D:, and every test file fails with
// "Cannot read properties of undefined (reading 'config')". Starting it from the real path avoids that.
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = realpathSync.native(join(import.meta.dirname, '..'));
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');

process.chdir(root);
process.argv[1] = vitest;

await import(pathToFileURL(vitest).href);
