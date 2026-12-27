/**
 * Generate React components from the SVGs in src/logos.
 *
 * The marks are passed through untouched — same paths, same fills, same
 * viewBox. That is deliberate: every vendor's brand guidelines require their
 * mark be used exactly as supplied, so this generator must never recolour,
 * simplify or redraw. If a mark needs to change, replace the .svg file.
 *
 * Run: npm run generate:logos
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOGO_DIR = path.join(root, 'src/logos');
const OUT = path.join(root, 'src/components/logos.generated.tsx');

/**
 * Service id -> the file holding that vendor's mark. Never redraw one: an
 * approximated logo is visibly wrong, and an altered mark is what vendors most
 * clearly prohibit. A destination with no entry falls back to a coloured dot.
 *
 * Sources for the later additions: LobeHub icons (MIT) for kagi, deepseek,
 * huggingface, kimi, cursor, aistudio, githubcopilot and v0; duck.ai's own
 * favicon; T3's mark from pingdotgg/t3code (MIT),
 * with its black fill set to currentColor so it shows on a dark menu; Scira's from its public repo.
 */
const MAP = {
  chatgpt: 'openai.svg',
  claude: 'claude-color.svg',
  grok: 'grok.svg',
  perplexity: 'perplexity-color.svg',
  mistral: 'mistral-color.svg',
  qwen: 'qwen-color.svg',
  zai: 'zai.svg',
  kagi: 'kagi.svg',
  deepseek: 'deepseek-color.svg',
  t3chat: 't3.svg',
  huggingchat: 'huggingface-color.svg',
  duckai: 'duckai.svg',
  kimi: 'kimi-color.svg',
  cursor: 'cursor.svg',
  aistudio: 'aistudio.svg',
  'github-copilot': 'githubcopilot.svg',
  v0: 'v0.svg',
  scira: 'scira.svg',
};

const pascal = (id) =>
  id.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase()) + 'Logo';

/** React equivalent of a hyphenated SVG attribute. */
function camel(attr) {
  return attr.replace(/-(\w)/g, (_, c) => c.toUpperCase());
}

/**
 * Presentation attributes that live on the root `<svg>` and are inherited by
 * every child.
 *
 * Dropping these silently changes the mark. `fill="currentColor"` is what makes
 * a monochrome logo take the surrounding text colour — without it the paths
 * default to black and vanish on a dark menu — and `fill-rule="evenodd"` is
 * what punches the holes out of the OpenAI knot. Neither is decoration.
 */
const INHERITED = [
  'fill',
  'fill-rule',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
];

/** Pull the viewBox, inherited presentation attributes, and inner markup. */
function parse(svg) {
  const viewBox = (svg.match(/viewBox="([^"]+)"/) || [, '0 0 24 24'])[1];

  const root = (svg.match(/<svg[^>]*>/) || [''])[0];
  const rootAttrs = {};
  for (const attr of INHERITED) {
    const m = root.match(new RegExp(`\\s${attr}="([^"]*)"`));
    if (m) rootAttrs[camel(attr)] = m[1];
  }

  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>[\s\S]*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    // React needs SVG presentation attributes camelCased (stop-color ->
    // stopColor). data-* and aria-* are the two families it wants left alone.
    .replace(/\s([a-z]+(?:-[a-z]+)+)=("[^"]*")/g, (whole, attr, value) => {
      if (/^(data|aria)-/.test(attr)) return whole;
      const camel = attr.replace(/-(\w)/g, (_, c) => c.toUpperCase());
      return ` ${camel}=${value}`;
    })
    .trim();
  return { viewBox, inner, rootAttrs };
}

const parts = [];
const entries = [];

for (const [id, file] of Object.entries(MAP)) {
  const full = path.join(LOGO_DIR, file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing logo file for "${id}": ${file}`);
  }
  const { viewBox, inner, rootAttrs } = parse(fs.readFileSync(full, 'utf8'));
  const name = pascal(id);
  const attrs = Object.entries(rootAttrs)
    .map(([k, v]) => ` ${k}=${JSON.stringify(v)}`)
    .join('');
  parts.push(
    `/** ${id} — from src/logos/${file}, unmodified. */\n` +
      `export const ${name}: React.FC<IconProps> = ({ size = 16, ...rest }) => (\n` +
      `  <svg width={size} height={size} viewBox="${viewBox}"${attrs} aria-hidden="true" focusable="false" {...rest}>\n` +
      `    ${inner}\n` +
      `  </svg>\n` +
      `);\n${name}.displayName = ${JSON.stringify(name)};`
  );
  entries.push(`  ${JSON.stringify(id)}: ${name},`);
}

const out = `/* eslint-disable */
/**
 * GENERATED FILE — do not edit.
 * Run \`npm run generate:logos\` after changing src/logos/*.svg.
 *
 * Vendor marks are reproduced exactly as supplied. Do not recolour them, do
 * not force currentColor, and do not redraw them to match a design system:
 * every vendor's brand terms require the mark be used unaltered.
 *
 * AskAI and AskAILink show these by default; icons={false} turns them off.
 *
 * Using a third party's trademark in your product is your decision to make.
 * Check each vendor's brand guidelines before shipping.
 */
import * as React from 'react';
import type { IconProps } from './icons';

${parts.join('\n\n')}

/** Every mark, keyed by service id. Pass straight to the \`icons\` prop. */
export const logos: Record<string, React.FC<IconProps>> = {
${entries.join('\n')}
};
`;

fs.writeFileSync(OUT, out);
console.log(
  `Wrote ${path.relative(root, OUT)} — ` +
    `${Object.keys(MAP).length} vendor marks.`
);
