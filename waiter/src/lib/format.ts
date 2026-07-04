/** "245000" -> "245 000 so'm" (thin space thousands separator, per spec's price format). */
export function formatSom(amount: number): string {
  const withSpaces = Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${withSpaces} so'm`;
}

export function formatClock(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}
