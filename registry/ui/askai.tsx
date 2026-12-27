"use client";

/**
 * askai — a popover launcher that sends anything on your page to an AI.
 *
 * Installed with `npx shadcn@latest add @raptrx/askai`, so this file is yours:
 * it uses your Popover and your Tailwind tokens. The one thing it
 * does not own is the destination data. Deep-link parameters are undocumented
 * and change without notice, so the URL, parameter, length cap and auto-submit
 * behaviour for every destination come from `@raptrx/askai`, where they are
 * re-verified weekly. A copy-pasted list rots; a dependency updates.
 */

import * as React from "react";
import { Check, Copy } from "lucide-react";
import {
  buildPrompt,
  DEFAULT_SERVICE_IDS,
  looksLikeCode,
  VERIFIED_SERVICE_IDS,
  type AiService,
  type PromptContent,
  type PromptResult,
} from "@raptrx/askai";
import { logos } from "@raptrx/askai/logos";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * A sparkle that turns, and gains two companions, on hover and while open.
 * Still otherwise. Swap it out with the `mascot` prop.
 */
export function AskAISpark({
  awake = false,
  size = "default",
  className,
}: {
  awake?: boolean;
  size?: "default" | "compact";
  className?: string;
}) {
  const companion = cn(
    "origin-center scale-0 opacity-0 transition duration-300 [transform-box:fill-box] motion-reduce:transition-none",
    "group-hover/askai:scale-100 group-hover/askai:opacity-100",
    awake && "scale-100 opacity-100"
  );
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={cn("shrink-0", size === "compact" ? "size-4" : "size-[18px]", className)}
    >
      <path
        className={cn(
          "origin-center transition-transform duration-300 ease-out [transform-box:fill-box] motion-reduce:transition-none",
          "group-hover/askai:rotate-90",
          awake && "rotate-90"
        )}
        d="M9 3.5 10.6 8a2 2 0 0 0 1.4 1.4l4.5 1.6-4.5 1.6a2 2 0 0 0-1.4 1.4L9 18.5 7.4 14A2 2 0 0 0 6 12.6L1.5 11 6 9.4A2 2 0 0 0 7.4 8Z"
      />
      <path className={companion} d="m16 1 .9 2.1L19 4l-2.1.9L16 7l-.9-2.1L13 4l2.1-.9Z" />
      <path className={cn(companion, "delay-75")} d="m17 14.5.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6Z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export type AskAIProps = {
  /** What to send. A string, `{ text, language }`, or any object (JSON). */
  content: PromptContent;
  /** What you want the AI to do. Defaults to a neutral instruction. */
  goal?: string;
  /** Heading inside the popover. */
  title?: string;
  /** Line under the heading. Defaults to `goal`, so people see what will be asked. */
  description?: string;
  /** Text on the trigger. Ignored when `sparkOnly`. */
  label?: string;
  /** Native title on the trigger. Defaults to the label when `sparkOnly`. */
  tooltip?: string;
  /** Render just the mascot in a square trigger, no label. */
  sparkOnly?: boolean;
  /** Replace the default mascot. */
  mascot?: React.ReactNode;
  /**
   * Destinations to offer. `'all'`, the default, is every verified one; `'default'`
   * is a short list of four. Over five show as a grid, fewer as a list.
   * Deprecated ids (Gemini, Microsoft Copilot) throw — they never worked.
   */
  services?: AiService[] | "default" | "all";
  size?: "default" | "compact";
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called after a successful copy. */
  onCopy?: (prompt: string) => void;
  /** Called when a destination is chosen. */
  onOpen?: (result: PromptResult) => void;
  className?: string;
  style?: React.CSSProperties;
};

function resolveServices(services: AskAIProps["services"]): AiService[] {
  if (!services || services === "all") return [...VERIFIED_SERVICE_IDS];
  if (services === "default") return [...DEFAULT_SERVICE_IDS];
  return services;
}

// shortcut: repeats the package's code fencing, replace with its `formatPrompt` once 2.1 is the minimum version.
function fullText(goal: string, content: PromptContent): string {
  const { text, language } =
    typeof content === "string"
      ? { text: content, language: undefined }
      : "text" in content && typeof content.text === "string"
        ? (content as { text: string; language?: string })
        : { text: JSON.stringify(content, null, 2), language: "json" };
  if (!language && !looksLikeCode(text)) return `${goal}\n\n${text}`;
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const bar = "`".repeat(Math.max(3, longest + 1));
  return `${goal}\n\n${bar}${language ?? ""}\n${text}\n${bar}`;
}

/** Arrow keys, Home and End move between options; Tab still works as usual. */
function moveFocus(e: React.KeyboardEvent<HTMLDivElement>, cols: number) {
  if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
  const options = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-askai-option]"));
  const at = options.indexOf(document.activeElement as HTMLElement);
  const last = options.length - 1;
  // Option 0 is Copy, which sits alone above the grid.
  const to = {
    ArrowDown: at < 1 ? at + 1 : at + cols,
    ArrowUp: at - cols,
    ArrowRight: at + 1,
    ArrowLeft: at - 1,
    Home: 0,
    End: last,
  }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  options[Math.min(Math.max(to, 0), last)]?.focus();
}

const COLS = 3;

const option = cn(
  "group/option w-full cursor-pointer rounded-md text-foreground",
  "transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
);
const row = cn(option, "flex h-9 items-center gap-2.5 px-2 text-sm pointer-coarse:h-11");
const tile = cn(option, "relative flex h-14 flex-col items-center justify-center gap-1.5 px-1 text-[11px]");

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function AskAI({
  content,
  goal = "Help me with this",
  title = "Ask AI about this",
  description = goal,
  label = "Ask AI",
  tooltip,
  sparkOnly = false,
  mascot,
  services,
  size = "default",
  side = "bottom",
  align = "end",
  defaultOpen = false,
  open,
  onOpenChange,
  onCopy,
  onOpen,
  className,
  style,
}: AskAIProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const changeOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );

  const [copied, setCopied] = React.useState(false);
  const [fallback, setFallback] = React.useState(false);

  const ids = React.useMemo(() => resolveServices(services), [services]);

  // One result per destination. A deprecated id must not take the whole
  // control down, so it is dropped rather than thrown here.
  const results = React.useMemo(
    () =>
      ids.flatMap((id) => {
        try {
          return [buildPrompt(goal, content, id)];
        } catch {
          return [];
        }
      }),
    [ids, goal, content]
  );

  // The clipboard gets the untruncated prompt: it has no length ceiling.
  const fullPrompt = React.useMemo(() => fullText(goal, content), [goal, content]);

  const shortened = results.filter((r) => r.truncated).length;
  const grid = results.length > 5;

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copyPrompt = React.useCallback(async () => {
    const ok = await writeClipboard(fullPrompt);
    if (ok) {
      setCopied(true);
      setFallback(false);
      onCopy?.(fullPrompt);
    } else {
      // Browser refused the clipboard; give them something to select.
      setFallback(true);
    }
  }, [fullPrompt, onCopy]);

  const tooltipText = tooltip ?? (sparkOnly ? label : undefined);
  const compact = size === "compact";

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        className={cn(
          "group/askai inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-background font-medium text-foreground shadow-xs",
          "transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isOpen && "bg-muted",
          compact ? "h-8 text-xs" : "h-9 text-sm",
          sparkOnly
            ? cn("pointer-coarse:size-11", compact ? "w-8" : "w-9")
            : cn("pointer-coarse:h-11", compact ? "px-2.5" : "px-3"),
          className
        )}
        style={style}
        aria-label={sparkOnly ? tooltipText : undefined}
        title={tooltipText}
      >
        {mascot ?? <AskAISpark awake={isOpen} size={size} />}
        {!sparkOnly && <span>{label}</span>}
      </PopoverTrigger>

      <PopoverContent
        side={side}
        align={align}
        sideOffset={6}
        aria-label={title}
        onKeyDown={(e) => moveFocus(e, grid ? COLS : 1)}
        className={cn("block max-w-[calc(100vw-1.5rem)] rounded-xl p-1.5", grid ? "w-[21rem]" : "w-72")}
      >
        <div className="px-2 pb-2 pt-1.5">
          <p className="text-sm font-medium">{title}</p>
          {description && (
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</p>
          )}
        </div>

        {/* First on purpose: copying is the one route that never shortens. */}
        <button type="button" data-askai-option="" onClick={() => void copyPrompt()} className={row}>
          {copied ? (
            <Check aria-hidden="true" className="size-[18px]" />
          ) : (
            <Copy aria-hidden="true" className="size-[18px]" />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy prompt"}</span>
          {shortened > 0 && <span className="ms-auto text-xs text-muted-foreground">Full text</span>}
        </button>

        {fallback && (
          <textarea
            readOnly
            rows={3}
            value={fullPrompt}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Select and copy this prompt"
            className="my-1 w-full rounded-md border border-border bg-background p-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        )}

        <div aria-hidden="true" className="-mx-1.5 my-1.5 h-px bg-border" />

        <ul className={cn(grid && "grid max-h-[min(22rem,50vh)] grid-cols-3 gap-0.5 overflow-y-auto overscroll-contain")}>
          {results.map((r, i) => {
            const Mark = logos[String(r.service)];
            const hint = r.truncated ? "Shortened" : r.autoSubmit ? "Sends now" : "Press Enter";
            return (
              <li key={`${i}-${String(r.service)}`} className="min-w-0">
                <a
                  data-askai-option=""
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={grid ? `${r.name}: ${hint.toLowerCase()}` : undefined}
                  onClick={() => onOpen?.(r)}
                  className={grid ? tile : row}
                >
                  {Mark ? (
                    <Mark
                      size={grid ? 20 : 18}
                      className="shrink-0 transition-transform duration-150 group-hover/option:scale-110 motion-reduce:transition-none"
                    />
                  ) : (
                    <span aria-hidden="true" className="w-5 text-center text-xs font-semibold">
                      {r.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="max-w-full truncate">{r.name}</span>
                  <span
                    className={cn(
                      grid ? "sr-only" : "ms-auto shrink-0 text-xs text-muted-foreground",
                      !grid && r.truncated && "text-amber-700 dark:text-amber-400"
                    )}
                  >
                    {hint}
                  </span>
                  {/* Only when some are cut and some are not; otherwise the note below says it. */}
                  {grid && r.truncated && shortened < results.length && (
                    <span aria-hidden="true" className="absolute end-2 top-2 size-1.5 rounded-full bg-amber-500" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {(shortened > 0 || grid) && (
          <p className="-mx-1.5 mt-1.5 border-t border-border px-3.5 pb-1 pt-2 text-xs text-muted-foreground">
            {shortened === 0
              ? "Some send right away, others wait for you to press Enter."
              : shortened === results.length
                ? "Too long for a link. Copy the prompt to send all of it."
                : "Dots mark links that carry a shortened prompt. Copy sends all of it."}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
