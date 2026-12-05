/** Build clipboard text from rendered code lines.
 * Terminal frames: if any line matches /^\$ /, return only the lines matching /^\$( |$)/,
 * with that prefix removed, joined by '\n' (so output lines are not copied).
 * Otherwise return lines.join('\n'). */
export function extractCopyText(lines: readonly string[], isTerminal: boolean): string {
  if (isTerminal && lines.some((l) => /^\$ /.test(l))) {
    return lines
      .filter((l) => /^\$( |$)/.test(l))
      .map((l) => l.replace(/^\$ ?/, ''))
      .join('\n');
  }
  return lines.join('\n');
}
