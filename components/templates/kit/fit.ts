/* Font sizes that keep long names whole. A name is never broken in the
   middle of a word: when its longest word would not fit the column at the
   design's size, the size shrinks just enough. Pure CSS, so the first paint
   is already right on every screen width (the site column is at most 480px).

   Average letter widths (em) of the display fonts, measured on long Kazakh
   names with wide letters (Ш, М, Ж) so they err on the safe side. */
export const EM = {
  cormorantInfantItalic: 0.52,
  prata: 0.7,
  caveatBold: 0.48,
  caveat: 0.58,
  playfairItalic: 0.59,
  forum: 0.58,
  oldStandardItalic: 0.62,
  notoSerifDisplayItalic: 0.66,
  alice: 0.66,
  cormorant: 0.56,
  ebGaramondItalic: 0.56,
  badScript: 0.52,
  yeseva: 0.7,
  notoSerifDisplay: 0.7,
  alegreyaItalicBold: 0.58,
} as const;

/** Letters in the longest word (words split by spaces, dashes and "&"). */
export function longestWord(text: string | string[]): number {
  const s = Array.isArray(text) ? text.join(" ") : text;
  return Math.max(1, ...s.split(/[\s\-–—&]+/).filter(Boolean).map((w) => Array.from(w).length));
}

/**
 * `max` (any CSS length, e.g. "clamp(44px, 13vw, 62px)"), capped so that the
 * longest word of `text` fits on one line. `em` is the font's average letter
 * width, `pad` the horizontal padding around the text in px, and `cols` the
 * number of columns sharing the width (2 for side-by-side portraits).
 */
export function fitFont(text: string | string[], max: string, em: number, pad = 48, cols = 1): string {
  const width = cols > 1 ? `(min(100vw, 480px) - ${pad}px) / ${cols}` : `(min(100vw, 480px) - ${pad}px)`;
  return `min(${max}, calc(${width} / ${(longestWord(text) * em).toFixed(2)}))`;
}
