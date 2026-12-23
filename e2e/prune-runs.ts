/**
 * E2E 실행 기록(e2e-results/<시각>/) 중 지울 폴더를 고른다(#132). 파일 시스템은 playwright.config.ts만 만진다.
 *
 * - `live`(e2e:live 기록)는 따로 정리하므로 늘 뺀다.
 * - 파일이 하나라도 있는 폴더만 센다. 최신 순으로 `keep - 1`개를 남기고 지운다(이번 실행 폴더가 들어올 몫을 하나 비운다).
 * - 빈 폴더는 세지 않는다. 테스트 없이 설정만 읽어도 폴더가 생기는데, 이것이 실제 기록을 밀어내지 않게 한다.
 *   만든 지 1시간이 넘은 빈 폴더만 지운다(실행 중인 폴더를 지우지 않게). 만든 시각은 폴더 이름에서 읽고, 못 읽으면 지우지 않는다.
 */
export type RunDir = { name: string; empty: boolean };

/** 빈 폴더를 지우기까지 기다리는 시간 */
export const EMPTY_RUN_GRACE_MS = 60 * 60 * 1000;

/** 실행 폴더 이름(`new Date().toISOString()`의 `:`·`.`을 `-`로 바꾼 것)에서 만든 시각을 읽는다 */
export function runDirTime(name: string): number | null {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/.exec(name);
  if (!match) return null;
  const [, date, hh, mm, ss, ms] = match;
  const time = Date.parse(`${date}T${hh}:${mm}:${ss}.${ms}Z`);
  return Number.isNaN(time) ? null : time;
}

/** 지울 폴더 이름 */
export function runDirsToPrune(dirs: readonly RunDir[], keep: number, now: number): string[] {
  const runs = dirs.filter((dir) => dir.name !== "live");
  const withFiles = runs
    .filter((dir) => !dir.empty)
    .map((dir) => dir.name)
    .sort()
    .reverse();
  const oldRuns = withFiles.slice(Math.max(keep - 1, 0));
  const staleEmpty = runs
    .filter((dir) => dir.empty)
    .filter((dir) => {
      const time = runDirTime(dir.name);
      return time !== null && now - time > EMPTY_RUN_GRACE_MS;
    })
    .map((dir) => dir.name);
  return [...oldRuns, ...staleEmpty];
}
