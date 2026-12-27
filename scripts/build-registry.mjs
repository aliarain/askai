/**
 * Emit the shadcn registry from registry/ into r/.
 *
 *   npx shadcn@latest add https://raw.githubusercontent.com/aliarain/askai/main/r/askai.json
 *
 * or, with the namespace configured in components.json:
 *
 *   npx shadcn@latest add @raptrx/askai
 *
 * Run: npm run build:registry
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const OUT = path.join(root, 'r');

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const items = [
  {
    name: 'askai',
    type: 'registry:ui',
    title: 'Ask AI',
    description:
      'A popover launcher that sends anything on your page to ChatGPT, Claude, Perplexity, Grok and fourteen more — with deep links that are verified weekly rather than copied once.',
    // The UI is yours; the destination data is a dependency on purpose. Deep-link
    // parameters rot, and a dependency updates where a copy cannot.
    dependencies: [`@raptrx/askai@^${pkg.version}`, 'lucide-react'],
    registryDependencies: ['popover'],
    files: [
      {
        path: 'registry/ui/askai.tsx',
        type: 'registry:ui',
        target: 'components/ui/askai.tsx',
      },
    ],
    docs: read('registry/docs/askai.md'),
    categories: ['ai', 'buttons'],
  },
  {
    name: 'askai-demo',
    type: 'registry:example',
    title: 'Ask AI demo',
    description: 'The demo from the docs: every variant of the launcher, wired to real content.',
    // By URL: the @raptrx namespace only resolves for projects that configured it.
    registryDependencies: ['https://raw.githubusercontent.com/aliarain/askai/main/r/askai.json'],
    files: [
      {
        path: 'registry/examples/askai-demo.tsx',
        type: 'registry:example',
        target: 'components/askai-demo.tsx',
      },
    ],
  },
];

fs.mkdirSync(OUT, { recursive: true });

// One file per item, with content inlined — this is what `shadcn add <url>` fetches.
for (const item of items) {
  const withContent = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    ...item,
    files: item.files.map((f) => ({ ...f, content: read(f.path) })),
  };
  fs.writeFileSync(path.join(OUT, `${item.name}.json`), JSON.stringify(withContent, null, 2) + '\n');
}

// The index, without content — what a namespace resolves against.
const index = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'raptrx',
  homepage: 'https://docs.aliarain.com/askai',
  items: items.map(({ docs, ...rest }) => rest),
};
fs.writeFileSync(path.join(OUT, 'registry.json'), JSON.stringify(index, null, 2) + '\n');

console.log(`Wrote r/registry.json and ${items.map((i) => `r/${i.name}.json`).join(', ')}`);
