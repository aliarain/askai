import * as React from 'react';
import { logos } from './logos.generated';

/**
 * Interface glyphs, and the lookup that picks a destination's icon.
 *
 * Vendor logos live in `logos.generated.tsx`, exactly as supplied. They show by
 * default; `icons={false}` replaces them with neutral dots.
 *
 * All glyphs are 1.5px stroke on a 16px grid, matching the optical weight of
 * the 500-weight label beside them, and take their colour from `currentColor`.
 */

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

function glyph(
  displayName: string,
  path: React.ReactNode
): React.FC<IconProps> {
  const Component: React.FC<IconProps> = ({ size = 16, ...rest }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {path}
    </svg>
  );
  Component.displayName = displayName;
  return Component;
}

/** Default mark for an AI destination. */
export const SparkleIcon = glyph(
  'SparkleIcon',
  <path d="M8 1.75 9.4 5.9a2 2 0 0 0 1.2 1.2L14.25 8.5l-3.65 1.4a2 2 0 0 0-1.2 1.2L8 15.25l-1.4-4.15a2 2 0 0 0-1.2-1.2L1.75 8.5 5.4 7.1a2 2 0 0 0 1.2-1.2Z" />
);

export const CopyIcon = glyph(
  'CopyIcon',
  <>
    <rect x="5.75" y="5.75" width="8.5" height="8.5" rx="1.75" />
    <path d="M10.25 3.5v-.25A1.5 1.5 0 0 0 8.75 1.75h-5.5A1.5 1.5 0 0 0 1.75 3.25v5.5a1.5 1.5 0 0 0 1.5 1.5h.25" />
  </>
);

export const CheckIcon = glyph('CheckIcon', <path d="m3 8.5 3.5 3.5L13 4.5" />);

export const ChevronDownIcon = glyph(
  'ChevronDownIcon',
  <path d="m4 6.25 4 4 4-4" />
);

/** Marks a menu item that leaves the page. */
export const ExternalIcon = glyph(
  'ExternalIcon',
  <>
    <path d="M6.25 3.25h-2A1.5 1.5 0 0 0 2.75 4.75v7a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5v-2" />
    <path d="M9.5 2.75h3.75V6.5M13 3 7.25 8.75" />
  </>
);

export const MarkdownIcon = glyph(
  'MarkdownIcon',
  <>
    <rect x="1.75" y="3.75" width="12.5" height="8.5" rx="1.75" />
    <path d="M4.25 10V6l2 2.25L8.25 6v4M10.75 6v4M9.5 8.75l1.25 1.25L12 8.75" />
  </>
);

/**
 * Map of service id to a custom icon component.
 *
 * @example
 * <AskAI icons={{ chatgpt: MyClearedOpenAiMark }} … />
 */
export type ServiceIcons = Record<string, React.FC<IconProps>>;

/**
 * A neutral dot in the destination's own brand colour.
 *
 * The default fallback used to be one identical sparkle for every row, so the
 * icon column carried no information at all while the registry already held a
 * colour per service. A dot is not a logo — it borrows no mark — but it does
 * let the eye tell rows apart and find a familiar destination without reading.
 */
export const BrandDot: React.FC<IconProps & { color?: string }> = ({
  size = 16,
  color = 'currentColor',
  ...rest
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    <circle cx="8" cy="8" r="5" fill={color} />
    <circle cx="8" cy="8" r="5" stroke="currentColor" strokeOpacity="0.4" />
  </svg>
);
BrandDot.displayName = 'BrandDot';

/**
 * Resolve the glyph for a destination.
 *
 * A consumer-supplied icon wins, then the vendor's logo. `icons={false}` turns
 * logos off; that, or a custom destination, gets a dot in its brand colour, and
 * the neutral sparkle when there is no colour.
 */
export function getIcon(
  service: string,
  icons?: ServiceIcons | false,
  color?: string
): React.FC<IconProps> {
  const icon = icons === false ? undefined : (icons?.[service] ?? logos[service]);
  if (icon) return icon;
  if (!color) return SparkleIcon;
  const Dot: React.FC<IconProps> = (props) => <BrandDot color={color} {...props} />;
  Dot.displayName = `BrandDot(${service})`;
  return Dot;
}
