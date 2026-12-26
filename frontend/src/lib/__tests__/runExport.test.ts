import { describe, expect, it } from "vitest";

import type { BacktestMetrics } from "@/lib/api";
import { renderCsvRow } from "@/lib/exportUtils";
import { buildMetricsCsv, buildTradesCsv } from "@/lib/runExport";

describe("run CSV exports", () => {
  it.each(["=1+1", "+cmd", "-2+3", "@SUM(A1)", "  =1+1", "\t=1+1", "\tnote"])("neutralizes the formula %j", (reason) => {
    expect(buildTradesCsv([{ reason }])).toBe(`reason\n'${reason}`);
  });

  it("neutralizes and quotes a leading carriage return", () => {
    expect(buildTradesCsv([{ reason: "\r=1+1" }])).toBe("reason\n\"'\r=1+1\"");
    expect(renderCsvRow(["reason"], { reason: "\rnote" })).toBe("\"'\rnote\"");
  });

  it("neutralizes column and metric names", () => {
    expect(buildTradesCsv([{ "=A1": "x" }])).toBe("'=A1\nx");
    expect(buildMetricsCsv({ "@custom": 1 } as unknown as BacktestMetrics)).toBe("metric,value\n'@custom,1");
  });

  it("keeps signed numbers as numbers", () => {
    expect(buildTradesCsv([{ pnl: "-12.5", change: "+0.3", tiny: "-1e-7" }])).toBe("pnl,change,tiny\n-12.5,+0.3,-1e-7");
    expect(buildMetricsCsv({ max_drawdown: -0.25, sortino: null } as unknown as BacktestMetrics)).toBe(
      "metric,value\nmax_drawdown,-0.25\nsortino,",
    );
  });

  it("quotes separators and collects every column", () => {
    expect(buildTradesCsv([{ code: "A,B" }, { note: 'said "no"' }])).toBe('code,note\n"A,B",\n,"said ""no"""');
    expect(buildTradesCsv([])).toBe("");
  });
});
