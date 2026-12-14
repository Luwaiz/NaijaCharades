/** Largest size at which the phrase fits the screen, without relying on native auto-shrink. */
export function fitFontSize(text: string, width: number, height: number, max: number) {
  const longestWord = Math.max(...text.split(' ').map((w) => w.length));
  let size = max;
  const tooBig = () =>
    longestWord * size * 0.62 > width || Math.ceil((text.length * size * 0.58) / width) * size * 1.12 > height;
  while (size > 24 && tooBig()) size -= 2;
  return size;
}
