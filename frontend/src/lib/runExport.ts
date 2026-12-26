import type { BacktestMetrics } from "@/lib/api";
import { renderCsvCell } from "@/lib/exportUtils";

export function buildTradesCsv(trades: Array<Record<string, string>>): string {
  if (trades.length === 0) return "";
  const keys = [...new Set(trades.flatMap(Object.keys))];
  const header = keys.map(renderCsvCell).join(",");
  const rows = trades.map((trade) => keys.map((key) => renderCsvCell(trade[key])).join(","));
  return [header, ...rows].join("\n");
}

export function buildMetricsCsv(metrics: BacktestMetrics): string {
  const rows = Object.entries(metrics).map(([key, value]) => `${renderCsvCell(key)},${renderCsvCell(value)}`);
  return ["metric,value", ...rows].join("\n");
}
