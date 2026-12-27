# askai

> An Ask AI button for React and shadcn/ui. Opens any page, code block or error in ChatGPT, Claude, Perplexity, Grok and more, or copies it as a prompt.

[![npm](https://img.shields.io/npm/v/@raptrx/askai)](https://www.npmjs.com/package/@raptrx/askai)
[![license](https://img.shields.io/npm/l/@raptrx/askai)](./LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/aliarain/askai/main/.github/assets/askai-dark.png">
  <img src="https://raw.githubusercontent.com/aliarain/askai/main/.github/assets/askai-light.png" width="420" alt="Ask AI button with its popover open: Copy prompt, then 18 AI destinations with logos and names">
</picture>

```bash
npx shadcn@latest add https://raw.githubusercontent.com/aliarain/askai/main/r/askai.json
```

```tsx
import { AskAI } from "@/components/ui/askai";

<AskAI goal="Explain this function" content={code} />
```

One file lands in `components/ui/`, built on your own Popover and Tailwind tokens, so it looks native on day one. Add `"@raptrx": "https://raw.githubusercontent.com/aliarain/askai/main/r/{name}.json"` under `registries` in `components.json` and it's `npx shadcn@latest add @raptrx/askai`.

Not on shadcn? The same thing ships as a plain package with its own stylesheet:

```bash
npm i @raptrx/askai
```

```tsx
import { AskAI } from '@raptrx/askai/react';
import '@raptrx/askai/styles.css';
```

## The file is yours. The data isn't.

The shadcn item copies the UI into your project and imports the destination data from `@raptrx/askai`. That split is the point. Every deep-link URL, parameter and length cap is re-verified weekly and arrives through npm; a copy-pasted provider list is correct on the day you paste it and rots from there. The component this was modelled on ships ChatGPT on `?q=` and Perplexity on `/search` — both broken — in every project that copied it, with no way to fix them.

It also works on both generations of shadcn. Current `shadcn init` builds on Base UI; most existing projects are on Radix. The two compose differently (`render` vs `asChild`), so this file avoids the one primitive where that matters. Verified by installing into a fresh project of each kind.

## For coding agents

Read [AGENTS.md](./AGENTS.md) first; it also ships in the package at `node_modules/@raptrx/askai/AGENTS.md`. `init` works without a terminal. To teach your agent when and how to use askai:

```bash
npx skills add aliarain/askai
```

---

## Why this exists

Every AI vendor accepts a prompt in a URL. None of them document it, none of them promise it will keep working, and they change it without notice. Most published "Ask AI" buttons are quietly broken as a result.

At the time of writing, six of the ten destinations shipped by this package's own 1.x were wrong:

| Destination | What was wrong |
|---|---|
| Gemini | Has never supported URL prefill. The button always opened an empty chat. |
| Microsoft Copilot | Prefill removed in late 2025 after a prompt-injection CVE. |
| ChatGPT | `?q=` only reaches the composer via a fallback redirect. `?prompt=` is stable. |
| Google AI Studio | Uses `?prompt=`, not `?q=`. |
| Perplexity | Needs `/search/new`, not `/search`. |
| Claude | Real cap is ~14,000 characters, not the 100,000 we claimed. |

So this package treats deep links as what they are — undocumented and perishable — and makes that safe:

- **Every destination carries a tier.** `verified` ships by default. `experimental` must be named explicitly. `deprecated` throws with the reason instead of opening an empty tab.
- **Every entry records when it was checked** and what the evidence was.
- **Nothing promises one-click.** Most destinations fill the composer and wait for Enter. The menu says which do which.

## Copy is the primary action

Deep links are bounded by URL length. Claude cuts at ~14,000 characters, Grok at ~7,500, Cursor at 8,000. Sending an AI half a function and letting it answer confidently about the wrong code is worse than not sending anything.

So the primary button copies, which has no ceiling. Deep links are the convenience path, and when content has to be shortened to fit one, the result says so rather than hiding it:

```tsx
const result = buildPrompt('Review this', longFile, 'claude');
result.truncated;     // true
result.droppedChars;  // 36114
result.autoSubmit;    // false — Claude fills the composer, user presses Enter
```

## Components

### `<AskAI>` — the split button

```tsx
<AskAI
  goal="Explain this function"
  content={code}
  services={['chatgpt', 'claude', 'perplexity']}
/>
```

| Prop | Default | |
|---|---|---|
| `goal` | — | What you want the AI to do |
| `content` | — | String, `{ text, language }`, or any object (serialized as JSON) |
| `services` | `'default'` | Array of ids, `'default'`, or `'all'` (verified tier only) |
| `label` | `'Copy prompt'` | Primary button label |
| `theme` | `'auto'` | `'light'`, `'dark'`, or follow the system |
| `align` | `'end'` | Menu alignment |
| `icons` | logos | Your own icon per service, or `false` for neutral dots |
| `onCopy` / `onOpen` | — | Analytics hooks |

Full menu-button keyboard support: arrows, Home/End, Escape restores focus to the trigger, Tab exits.

### `<AskAILink>` — one destination, no JavaScript

```tsx
<AskAILink service="claude" goal="Review this" content={code}>
  Ask Claude
</AskAILink>
```

Renders a plain `<a>`. No state, no effects, no client boundary — it works in a server component, and middle-click, Cmd-click and "copy link address" all behave.

## Core (no React)

```ts
import { buildPrompt, createAiPrompt, createAiPrompts } from '@raptrx/askai';

createAiPrompt('Explain this', code, 'chatgpt');   // → url string
buildPrompt('Explain this', code, 'claude');       // → PromptResult with truncation info
createAiPrompts('Explain this', code, 'all');      // → every verified destination
```

## Destinations

Run `npx @raptrx/askai list` to see the live table with parameters, caps and tiers.

**Verified (18)** — ChatGPT, Claude, Perplexity, Grok, Kagi Assistant, DeepSeek, Le Chat, T3 Chat, HuggingChat, Duck.ai, Z.ai, Kimi, Qwen Chat, Cursor, Google AI Studio, GitHub Copilot, v0, Scira

**Deprecated (2)** — Gemini, Microsoft Copilot. Neither supports prefill; both throw with the reason rather than opening an empty chat.

Caps are labelled by provenance — `documented` where the vendor publishes one, `measured` where it was observed, `assumed` where nothing exists and we chose a conservative floor. `npx @raptrx/askai list` shows which is which.

## Bring your own

Most companies with an AI assistant have their own. That is a first-class case, not an afterthought:

```ts
import { createRegistry } from '@raptrx/askai';

const registry = createRegistry();
registry.add('acme', {
  name: 'Acme AI',
  url: 'https://ai.acme.internal/chat',
  param: 'prompt',
});
```

Use `createRegistry()` rather than the global `addService()` anywhere requests share a process — the global registry is shared across every request, so one tenant's destination would leak into another's.

## Logos

Every destination shows its logo by default. Turn them off, or replace one:

```tsx
<AskAI icons={false} … />                    // neutral dots
<AskAI icons={{ chatgpt: MyOwnMark }} … />   // the rest keep their logo
```

Seven vendors ship their real mark — OpenAI, Claude, Grok, Perplexity, Mistral, Qwen and Z.ai — reproduced exactly as supplied, with their own colours. The rest get a monogram in their brand colour, because an approximated logo is worse than none: it is visibly wrong, and an altered mark is the thing vendors most clearly prohibit. Nothing here is redrawn or recoloured.

To use the marks elsewhere, `import { logos } from '@raptrx/askai/logos'`. They are third-party trademarks: most vendors require the mark be unaltered and several require written permission, so check their brand guidelines before shipping.

## CLI — own the code instead

Prefer copying the components into your project, shadcn-style?

```bash
npx @raptrx/askai init
npx @raptrx/askai init --services chatgpt,claude --dir ./src/components/ask-ai   # no prompts
```

Generates `core.ts`, `AskAiButton.tsx` and `AskAiLink.tsx` containing only the destinations you pick, with the verified parameters baked in. The generated output is compiled by this repo's test suite on every commit.

## Docs

[docs.aliarain.com/askai](https://docs.aliarain.com/askai)

## License

MIT © [Ali Arain](https://aliarain.com)
