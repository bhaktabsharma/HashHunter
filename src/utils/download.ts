export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Minimal, dependency-free CSV cell escaping (RFC 4180). */
export function toCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const needsQuoting = /[",\n]/.test(cell);
          const escaped = cell.replace(/"/g, '""');
          return needsQuoting ? `"${escaped}"` : escaped;
        })
        .join(','),
    )
    .join('\n');
}
