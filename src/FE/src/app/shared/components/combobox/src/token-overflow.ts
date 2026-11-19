/**
 * Tokens of a `multiple` combobox sit in a one-row box that wraps and clips: a token that wraps to a second row does
 * not fit. This reveals every token, reads which ones wrapped, and hides those (`data-overflow`) so the row shows only
 * what fits — the rest is shown as one "+N" chip (Design/Components/Combobox.md, mục Kích thước).
 *
 * Runs before paint (ResizeObserver / after render), touches only `data-overflow` on the `<li>` the template renders.
 * Returns the indexes of the hidden tokens, in order.
 */
export function measureTokenOverflow(list: HTMLElement): number[] {
  const tokens = Array.from(list.children) as HTMLElement[];
  for (const token of tokens) token.removeAttribute('data-overflow');
  const firstRowTop = tokens[0]?.offsetTop ?? 0;
  const hidden: number[] = [];
  tokens.forEach((token, index) => {
    if (token.offsetTop > firstRowTop) {
      token.setAttribute('data-overflow', '');
      hidden.push(index);
    }
  });
  return hidden;
}
