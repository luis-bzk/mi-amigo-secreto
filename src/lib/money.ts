// "20–30 €", "desde 20 €", "hasta 30 €" or null when there is no budget.
export function formatBudget(
  min: number | null | undefined,
  max: number | null | undefined,
  currency: string,
): string | null {
  const format = (value: number) =>
    new Intl.NumberFormat('es', {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);

  if (min != null && max != null) {
    if (min === max) return format(min);
    // "20–30 €": strip the symbol from the first number for a compact range.
    const [first, second] = [format(min), format(max)];
    const symbol = second.replace(/[\d\s., ]/g, '');
    return `${first.replace(symbol, '').trim()}–${second}`;
  }
  if (min != null) return `desde ${format(min)}`;
  if (max != null) return `hasta ${format(max)}`;
  return null;
}
