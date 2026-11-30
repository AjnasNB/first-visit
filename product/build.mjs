import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { actions, en, ml, samples, sourceFor } from './web/copy.mjs';

const here = new URL('./', import.meta.url);
const dist = new URL('dist/', here);
const templatePath = new URL('web/index.html', here);
await cp(new URL('web/', here), dist, {
  recursive: true, filter: path => path !== fileURLToPath(templatePath),
});

const template = await readFile(templatePath, 'utf8');
const escaping = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const initial = actions['check-deadline'];
for (const language of ['en', 'ml']) {
  const translated = language === 'ml';
  const source = sourceFor(initial.source, language);
  const values = {
    ...(translated ? ml : en), language, homeUrl: translated ? './ml' : './',
    canonical: `https://firstvisit.ajnasnb.com/${translated ? 'ml' : ''}`,
    toggleLanguage: translated ? 'en' : 'ml', toggleLabel: translated ? 'English' : 'മലയാളം',
    updateExample: samples[language][0], nextTitle: initial[language][0], nextReason: initial[language][1],
    nextSourceTitle: source.title, nextSourceUrl: source.url,
  };
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Missing ${language} label for ${key}`);
    return values[key].replace(/[&<>"']/g, char => escaping[char]);
  }).replace('<!-- language preload -->', translated
    ? '<link rel="preload" href="./fonts/noto-sans-malayalam-wght.woff2" as="font" type="font/woff2" crossorigin>' : '');
  await writeFile(new URL(translated ? 'ml.html' : 'index.html', dist), html);
}

await cp(new URL('../fonts/', here), new URL('fonts/', dist), { recursive: true });
await cp(new URL('../planner.js', here), new URL('planner.js', dist));
await mkdir(new URL('vendor/', dist), { recursive: true });
await cp(new URL('node_modules/pdf-lib/dist/pdf-lib.min.js', here), new URL('vendor/pdf-lib.min.js', dist));
await cp(new URL('node_modules/pdf-lib/LICENSE.md', here), new URL('vendor/pdf-lib-license.md', dist));
