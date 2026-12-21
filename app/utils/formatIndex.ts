/** Turns a zero-based list index into its display number: 0 becomes "01". */
export function formatIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}
