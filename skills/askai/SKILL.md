---
name: askai
description: Add an "Ask AI", "Open in ChatGPT", "Open in Claude" or "Copy page as prompt" button to a React, Next.js or shadcn/ui project, or build a prefilled ChatGPT, Claude, Perplexity or Grok link in any JavaScript project. Use when a user wants visitors to send a docs page, code block, error or record to their own AI assistant. Not for building an in-app chatbot or calling an LLM API.
---

# Ask AI buttons with @raptrx/askai

1. Install.
   - The project has `components.json` (shadcn/ui):
     `npx shadcn@latest add https://raw.githubusercontent.com/aliarain/askai/main/r/askai.json`
   - Otherwise: `npm i @raptrx/askai`
2. Render it, passing the live data the user is looking at as `content`.

   shadcn/ui:

   ```tsx
   import { AskAI } from '@/components/ui/askai';

   <AskAI goal="Explain this code" content={code} />
   ```

   npm package (import the stylesheet once per app):

   ```tsx
   import { AskAI } from '@raptrx/askai/react';
   import '@raptrx/askai/styles.css';

   <AskAI goal="Explain this code" content={code} />
   ```

   Without React: `createAiPrompt('Explain this', text, 'chatgpt')` from `@raptrx/askai` returns the URL.
3. Run the project's typecheck, then click the button and confirm the prompt reaches the composer.

Rules:

- Do not hand-write destination URLs. The parameters are undocumented and differ per vendor.
- Do not add Gemini or Microsoft Copilot. Neither supports prefill, and both throw.
- Label it "Ask AI" or "Open in ChatGPT", never "Run": most destinations wait for the user to press Enter.
- Links cap at roughly 7,500 to 16,000 characters. Long content should use the copy button.

Server components, error boundaries and logos: https://github.com/aliarain/askai/blob/main/AGENTS.md
