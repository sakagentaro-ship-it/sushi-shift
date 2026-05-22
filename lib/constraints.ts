import type { Position, SkillMatrix, Staff } from "./types";

/** スタッフがそのポジションに入れるかチェック */
export function canStaffWork(
  staff: Staff,
  position: Position,
  matrix: SkillMatrix,
): boolean {
  // スキルマトリクスの可否が最優先（明示的にチェックされていなければ false）
  if (!(matrix[staff.id]?.[position.id] ?? false)) return false;

  // スキルレベルチェック
  switch (position.requiredSkill) {
    case "anyone":
      return true;
    case "intermediate":
      return staff.skillLevel === "中級" || staff.skillLevel === "上級";
    case "senior":
      return staff.skillLevel === "上級";
    case "allowlist":
      return staff.isNetaAllowed;
  }
}

/** 勤務時間（分）から必要な休憩時間（分）を返す */
export function calcBreakMinutes(workMinutes: number): number {
  if (workMinutes >= 8 * 60) return 60;
  if (workMinutes >= 6 * 60) return 45;
  return 0;
}

/** HH:MM を分に変換 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** 分を HH:MM に変換 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 2つの時間範囲が重なっているか確認 */
export function overlaps(
  s1: string,
  e1: string,
  s2: string,
  e2: string,
): boolean {
  const start1 = timeToMinutes(s1);
  const end1 = timeToMinutes(e1);
  const start2 = timeToMinutes(s2);
  const end2 = timeToMinutes(e2);
  return start1 < end2 && start2 < end1;
}

/** その日が土日祝かどうか（祝日は簡易判定 — 必要なら祝日ライブラリ追加） */
export function isWeekend(dateStr: string): boolean {
  const date = new Date(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6;
}
