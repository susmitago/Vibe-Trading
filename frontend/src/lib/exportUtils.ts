export function assertFiniteNumbers(value: unknown, path = "export"): void {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`${path} must contain finite numbers`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertFiniteNumbers(item, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => assertFiniteNumbers(item, `${path}.${key}`));
  }
}

function csvText(value: string): string {
  // A leading tab or carriage return is dropped by some spreadsheets, exposing what follows it.
  const safe = /^(?:\s*[=+\-@]|[\t\r])/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const PLAIN_NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

/** A cell of data read from an artifact, where numbers arrive as text: "-12.5" stays a number. */
export function renderCsvCell(value: unknown): string {
  const text = String(value ?? "");
  return PLAIN_NUMBER.test(text) ? text : csvText(text);
}

export function renderCsvRow<Column extends string>(
  columns: readonly Column[],
  row: Partial<Record<Column, string | number>>,
): string {
  return columns.map((column) => {
    const value = row[column];
    return typeof value === "number" ? String(value) : csvText(value ?? "");
  }).join(",");
}
