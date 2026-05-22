import { POSITIONS_BY_ID } from "@/data/positions";
import { TIME_PERIODS } from "@/data/staffingRules";
import type {
  Availability,
  GeneratorResult,
  ShiftAssignment,
  SkillMatrix,
  Staff,
  UnderstaffedSlot,
} from "./types";
import {
  calcBreakMinutes,
  canStaffWork,
  isWeekend,
  overlaps,
  timeToMinutes,
} from "./constraints";

type WeeklyHoursTracker = Record<string, number>; // staffId → accumulated minutes

function getDateRange(weekStartDate: string): string[] {
  const dates: string[] = [];
  const start = new Date(weekStartDate);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

/** スタッフがその日・時間帯に出勤希望があるか確認 */
function getAvailability(
  staffId: string,
  date: string,
  periodStart: string,
  periodEnd: string,
  availabilities: Availability[],
): { start: string; end: string } | null {
  const avs = availabilities.filter(
    (a) => a.staffId === staffId && a.date === date,
  );
  for (const av of avs) {
    // 希望範囲がこの時間帯を完全に含む場合のみ有効
    if (
      timeToMinutes(av.startTime) <= timeToMinutes(periodStart) &&
      timeToMinutes(av.endTime) >= timeToMinutes(periodEnd)
    ) {
      return { start: periodStart, end: periodEnd };
    }
    // 部分的な重複も許容（出勤可能な範囲でアサイン）
    if (overlaps(av.startTime, av.endTime, periodStart, periodEnd)) {
      const actualStart =
        timeToMinutes(av.startTime) > timeToMinutes(periodStart)
          ? av.startTime
          : periodStart;
      const actualEnd =
        timeToMinutes(av.endTime) < timeToMinutes(periodEnd)
          ? av.endTime
          : periodEnd;
      return { start: actualStart, end: actualEnd };
    }
  }
  return null;
}

/** スタッフがその日にすでに割り当て済みの時間と重複するか */
function hasConflict(
  staffId: string,
  date: string,
  start: string,
  end: string,
  assignments: ShiftAssignment[],
): boolean {
  return assignments.some(
    (a) =>
      a.staffId === staffId &&
      a.date === date &&
      overlaps(a.startTime, a.endTime, start, end),
  );
}

export function generateShifts(
  weekStartDate: string,
  staff: Staff[],
  skillMatrix: SkillMatrix,
  availabilities: Availability[],
): GeneratorResult {
  const dates = getDateRange(weekStartDate);
  const assignments: ShiftAssignment[] = [];
  const understaffedSlots: UnderstaffedSlot[] = [];
  const weeklyMinutes: WeeklyHoursTracker = Object.fromEntries(
    staff.map((s) => [s.id, 0]),
  );

  for (const date of dates) {
    const weekend = isWeekend(date);
    const dayType = weekend ? "weekend" : "weekday";

    // 各時間帯をセクション順に処理（kitchen → hall）
    const periodsForDay = TIME_PERIODS;

    for (const period of periodsForDay) {
      const requiredCount = period.required[dayType];
      const positionIds =
        weekend && period.weekendPositionIds
          ? period.weekendPositionIds
          : period.positionIds;

      let assignedInPeriod = 0;

      for (const positionId of positionIds) {
        const position = POSITIONS_BY_ID[positionId];
        if (!position) continue;

        // このポジションの平日/土日祝有効チェック
        if (
          position.availableOn === "weekday" && weekend
        )
          continue;
        if (
          position.availableOn === "weekend" && !weekend
        )
          continue;

        // このポジションに割り当て可能なスタッフを探す（シャッフルして分散）
        const candidates = [...staff]
          .sort(() => 0.5 - Math.random())
          .filter((s) => {
            // スキルチェック
            if (!canStaffWork(s, position, skillMatrix)) return false;
            // 週間上限チェック（分換算）
            const periodMinutes =
              timeToMinutes(period.endTime) - timeToMinutes(period.startTime);
            if (
              weeklyMinutes[s.id] + periodMinutes >
              s.weeklyHoursLimit * 60
            )
              return false;
            // 希望日時チェック
            const avail = getAvailability(
              s.id,
              date,
              period.startTime,
              period.endTime,
              availabilities,
            );
            if (!avail) return false;
            // 同日の重複チェック
            if (
              hasConflict(s.id, date, avail.start, avail.end, assignments)
            )
              return false;
            return true;
          });

        if (candidates.length === 0) {
          // 未充足
          understaffedSlots.push({
            date,
            positionId,
            timePeriod: period.label,
            required: 1,
            assigned: 0,
          });
          continue;
        }

        // スコアリング: 週間残時間が多い順 → 公平分配
        const best = candidates.sort(
          (a, b) =>
            a.weeklyHoursLimit * 60 -
            weeklyMinutes[a.id] -
            (b.weeklyHoursLimit * 60 - weeklyMinutes[b.id]),
        )[0];

        const avail = getAvailability(
          best.id,
          date,
          period.startTime,
          period.endTime,
          availabilities,
        )!;

        const workMinutes =
          timeToMinutes(avail.end) - timeToMinutes(avail.start);
        const breakMinutes = calcBreakMinutes(workMinutes);

        assignments.push({
          id: crypto.randomUUID(),
          staffId: best.id,
          positionId,
          date,
          startTime: avail.start,
          endTime: avail.end,
          breakMinutes,
        });

        weeklyMinutes[best.id] += workMinutes;
        assignedInPeriod++;
      }

      // 期待合計人数に足りていれば充足チェックは位置精度ルール上OK
      void assignedInPeriod;
      void requiredCount;
    }
  }

  return { assignments, understaffedSlots };
}
