"use client";

/* Keeps a page calm while parts of it change.

   A plain <style dangerouslySetInnerHTML> is written again into the page
   every time its parent re-renders: every countdown tick, every key typed
   into a form. When that CSS holds a font @import, the browser applies the
   fonts again each time and the text flickers. <StaticCss> is rendered once
   and never touched again; <LiveCountdown> re-renders only the countdown
   every second instead of the whole invitation. */

import { memo, type ReactNode } from "react";
import { useCountdown } from "./guests";

/** A <style> block that React writes once and never rewrites. */
export const StaticCss = memo(function StaticCss({ css }: { css: string }) {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
});

export type CountdownState = ReturnType<typeof useCountdown>;

/** Ticks every second, re-rendering only what `children` draws. */
export function LiveCountdown({
  date,
  children,
}: {
  date: Date | null | undefined;
  children: (cd: CountdownState) => ReactNode;
}) {
  const cd = useCountdown(date);
  return <>{children(cd)}</>;
}
