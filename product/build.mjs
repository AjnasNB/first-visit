import { cp, mkdir } from 'node:fs/promises';

const here = new URL('./', import.meta.url);
const dist = new URL('dist/', here);
await cp(new URL('web/', here), dist, { recursive: true });
await cp(new URL('../fonts/', here), new URL('fonts/', dist), { recursive: true });
await cp(new URL('../planner.js', here), new URL('planner.js', dist));
await mkdir(new URL('vendor/', dist), { recursive: true });
await cp(new URL('node_modules/pdf-lib/dist/pdf-lib.min.js', here), new URL('vendor/pdf-lib.min.js', dist));
await cp(new URL('node_modules/pdf-lib/LICENSE.md', here), new URL('vendor/pdf-lib-license.md', dist));
