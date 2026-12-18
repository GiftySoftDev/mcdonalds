import { useMemo } from "react";
import { SvgXml } from "react-native-svg";
import { C } from "../theme";

/** The shape of an icon from any `@iconify-icons/*` package (or `@iconify-json/*` once loaded). */
export interface IconifyData {
  body: string;
  width?: number;
  height?: number;
}

/**
 * Draws an Iconify icon with react-native-svg, so it works on web, iOS and Android.
 * The icon data ships inside the app (no network request), e.g.
 *   import house from "@iconify-icons/lucide/house";
 *   <IconifyIcon icon={house} size={24} />
 * `stroke` overrides the line weight of stroke-based sets such as Lucide (its default is 2).
 */
export const IconifyIcon = ({
  icon,
  size = 24,
  color = C.ink,
  stroke,
}: {
  icon: IconifyData;
  size?: number;
  color?: string;
  stroke?: number;
}) => {
  const xml = useMemo(() => {
    const w = icon.width ?? 24;
    const h = icon.height ?? 24;
    let body = icon.body.replace(/currentColor/g, color);
    if (stroke)
      body = body.replace(/stroke-width="[\d.]+"/g, `stroke-width="${stroke}"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  }, [icon, color, stroke]);
  return <SvgXml xml={xml} width={size} height={size} />;
};
