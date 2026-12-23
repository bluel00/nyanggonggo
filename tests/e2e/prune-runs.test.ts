import { describe, expect, it } from "vitest";
import { runDirsToPrune, runDirTime, type RunDir } from "../../e2e/prune-runs";

const KEEP = 10;
const NOW = Date.parse("2026-12-23T12:00:00.000Z");
const HOUR = 60 * 60 * 1000;
/** playwright.config.ts와 같은 폴더 이름 */
const runName = (time: number) => new Date(time).toISOString().replace(/[:.]/g, "-");
const withFiles = (time: number): RunDir => ({ name: runName(time), empty: false });
const empty = (time: number): RunDir => ({ name: runName(time), empty: true });

describe("runDirsToPrune (#132)", () => {
  it("파일 있는 폴더 12개 + 빈 폴더 5개: 파일 있는 폴더는 최신 9개만 남고, 1시간 넘은 빈 폴더 3개만 지운다", () => {
    const runs = Array.from({ length: 12 }, (_, i) => withFiles(NOW - (12 - i) * 2 * HOUR - 30 * 60 * 1000));
    const staleEmpty = [empty(NOW - 3 * HOUR), empty(NOW - 2 * HOUR), empty(NOW - HOUR - 1000)];
    const freshEmpty = [empty(NOW - 5000), empty(NOW - 2000)];
    const pruned = runDirsToPrune([...runs, ...staleEmpty, ...freshEmpty], KEEP, NOW);
    const oldest3 = runs.slice(0, 3).map((dir) => dir.name);
    expect(pruned.sort()).toEqual([...oldest3, ...staleEmpty.map((dir) => dir.name)].sort());
    for (const dir of [...runs.slice(3), ...freshEmpty]) expect(pruned).not.toContain(dir.name);
  });

  it("빈 폴더가 아무리 많아도 파일 있는 폴더가 9개 이하면 하나도 지우지 않는다", () => {
    const runs = Array.from({ length: 9 }, (_, i) => withFiles(NOW - (i + 1) * HOUR));
    // 방금 만든 빈 폴더 30개(가장 최신이다)
    const freshEmpty = Array.from({ length: 30 }, (_, i) => empty(NOW - (i + 1) * 1000));
    expect(runDirsToPrune([...runs, ...freshEmpty], KEEP, NOW)).toEqual([]);
  });

  it("live는 지우지 않는다(파일이 있어도, 비어 있어도)", () => {
    const runs = Array.from({ length: 12 }, (_, i) => withFiles(NOW - (i + 1) * HOUR));
    expect(runDirsToPrune([...runs, { name: "live", empty: false }], KEEP, NOW)).not.toContain("live");
    expect(runDirsToPrune([{ name: "live", empty: true }], KEEP, NOW)).toEqual([]);
  });

  it("이름에서 시각을 못 읽는 빈 폴더는 지우지 않는다", () => {
    const dirs: RunDir[] = [
      { name: "scratch", empty: true },
      { name: "2026-12-16", empty: true },
      { name: "2026-13-40T99-99-99-999Z", empty: true },
    ];
    expect(runDirsToPrune(dirs, KEEP, NOW)).toEqual([]);
  });

  it("폴더 이름에서 만든 시각을 읽는다", () => {
    expect(runDirTime("2026-12-17T04-31-53-319Z")).toBe(Date.parse("2026-12-17T04:31:53.319Z"));
    expect(runDirTime("live")).toBeNull();
  });
});
