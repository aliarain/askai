# Changelog

## Unreleased

- `init` works without a terminal. It previously exited 0 having written
  nothing. New options: `--yes`, `--services`, `--goal`, `--dir`, `--force`.
- **Copy no longer shortens long prompts.** `<AskAI>` and `useAskAI` put a
  link-sized prompt on the clipboard: 39,000 characters became about 4,000,
  with no warning. The new `formatPrompt()` export returns the whole prompt.
- Logos show by default in `<AskAI>` and `<AskAILink>`. Pass `icons={false}`
  for the previous neutral dots. All 18 now have a real mark; the letter tiles
  are gone.
- Redesigned shadcn component: a 36px button that offers all 18 destinations
  by default, each with its logo and name. `services="default"` gives a list of
  four that also says which send now and which wait for Enter. Copy keeps code
  fences, arrow keys move between rows, and nothing animates while idle.
  Installed copies are unchanged until you run `shadcn add` again.
- `--version` reports the installed version instead of a stale constant.
- `AGENTS.md` ships in the npm package, and the repo has an installable agent
  skill: `npx skills add aliarain/askai`.
- The `askai-demo` registry item installs by URL without the `@raptrx`
  namespace configured.

## 2.0.1

- Ships as a shadcn registry item: `npx shadcn@latest add @raptrx/askai`
  (or by URL). The UI is copied into `components/ui/`; the destination
  data stays a dependency so it keeps updating. Works on both the Base UI
  and Radix generations of shadcn.
- The registry JSON (`r/`) is included in the package, so a version-pinned
  install URL exists at `https://unpkg.com/@raptrx/askai@2.0.1/r/askai.json`.
- README leads with the shadcn path.
- No changes to the library code, the CLI, or the stylesheet.

## 2.0.0

### Verification round two (2026-08-30)

All four previously-experimental destinations were corroborated by a second
independent source and promoted to verified, taking the verified count to 18
and leaving no experimental entries:

- `aistudio` — confirmed by two Google DeepMind/Cloud engineers and two
  shipping implementations. Fills the composer only; auto-submit is still an
  open feature request. Thinnest evidence of the verified set, as it rests on
  an announcement rather than documentation.
- `github-copilot` — confirmed in GitHub's own production source, four call
  sites plus a test. Uses `prompt`; `q` does not work, which is why a widely
  cited community thread wrongly concluded prefill was impossible.
- `v0` — **corrected**: it auto-submits, with no way to opt out. We previously
  claimed it did not.
- `scira` — **corrected**: it auto-submits, confirmed by reading the vendor's
  source rather than inferring.

Also adds `capSource` to every entry, recording whether a length cap is
`documented`, `measured`, or `assumed`. None of the four promoted vendors
publish a cap, and the registry now says so instead of implying a measured
number.

Breaking. Every deep-link parameter was re-verified against vendor
documentation and shipping implementations; six of the ten destinations in
1.x were wrong.

### Destinations

- `gemini` and `copilot` (Microsoft) are now **deprecated and throw**. Gemini
  has never supported URL prompt prefill; Microsoft Copilot's was removed in
  late 2025. Both previously opened an empty chat with no error. Use
  `aistudio` for a Google model and `github-copilot` for GitHub's product.
- `chatgpt` now uses `?prompt=` instead of `?q=`.
- `aistudio` now uses `?prompt=` instead of `?q=`.
- `perplexity` now points at `/search/new`.
- `claude`'s cap is 14,000 characters, down from a claimed 100,000.
- Added: T3 Chat, HuggingChat, Duck.ai, Z.ai, Kimi, Qwen Chat, Cursor,
  GitHub Copilot, v0, Scira.
- Every destination now carries a tier. `'all'` resolves to verified entries
  only; experimental ones must be named explicitly.

### API

- `buildPrompt()` returns `{ url, truncated, droppedChars, autoSubmit, … }`.
  Truncation is never silent.
- `createRegistry()` returns an isolated registry. `addService()` mutated
  module-level state shared across requests, which leaked between tenants on
  a server.
- `createAiPrompts()` defaults to a short curated set rather than everything.
- Removed `suggestService()`. Its heuristics were arbitrary — any content
  containing a question mark routed to Perplexity.
- `CreatePromptOptions.model` is gone; Claude and Gemini never supported it.
- The 1.x `ServiceConfig` shape is still accepted by `addService()`.

### React

- `AiButton` / `AiButtonBar` are replaced by `AskAI` (a split button) and
  `AskAILink` (a plain anchor).
- Navigation uses real anchors instead of `window.open`, so middle-click,
  Cmd-click and "copy link address" work.
- `'use client'` now survives bundling. The 1.x React entry was silently
  server-only and threw on the first hook under the Next.js App Router.
- Styles moved to `@raptrx/askai/styles.css`. Inline style objects could not
  express `:focus-visible`, `:active`, `prefers-reduced-motion`,
  `forced-colors` or dark mode, none of which 1.x had.
- Vendor logos removed. Seven of the ten in 1.x were fabricated, including a
  garbled Claude mark; shipping corrected ones would push brand-usage
  exposure onto every consumer. Supply your own via `icons`.

### Packaging

- Added the `./react` and `./styles.css` export conditions. `dist/react.*`
  was built but unreachable in 1.x.
- `react` is an optional peer dependency.

## 1.4.0 and earlier

See git history.
