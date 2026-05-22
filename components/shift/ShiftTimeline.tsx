"use client";

import { useCallback, useMemo, useState } from "react";
import {
  addDays,
  format,
  startOfWeek,
  isWeekend as dateFnsIsWeekend,
} from "date-fns";
import { ja } from "date-fns/locale";
import { ChevronLeftIcon, ChevronRightIcon, MagicWandIcon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { POSITIONS } from "@/data/positions";
import { generateShifts } from "@/lib/generator";
import { isWeekend, timeToMinutes } from "@/lib/constraints";
import type {
  Availability,
  ShiftAssignment,
  SkillMatrix,
  Staff,
  WeeklyShift,
} from "@/lib/types";
import { ShiftBlock } from "./ShiftBlock";
import { cn } from "@/lib/utils";

const DAY_START = "09:00";
const DAY_END = "23:00";
const DAY_START_MIN = timeToMinutes(DAY_START);
const DAY_END_MIN = timeToMinutes(DAY_END);

const HOUR_MARKS = Array.from(
  { length: DAY_END_MIN / 60 - DAY_START_MIN / 60 + 1 },
  (_, i) => DAY_START_MIN / 60 + i,
);

type Props = {
  staff: Staff[];
  skillMatrix: SkillMatrix;
  availabilities: Availability[];
  weeklyShifts: WeeklyShift[];
  onSave: (shift: WeeklyShift) => void;
};

export function ShiftTimeline({
  staff,
  skillMatrix,
  availabilities,
  weeklyShifts,
  onSave,
}: Props) {
  const [currentMonday, setCurrentMonday] = useState(() => {
    const today = new Date();
    return startOfWeek(today, { weekStartsOn: 1 });
  });

  const weekStartDate = format(currentMonday, "yyyy-MM-dd");
  const dates = Array.from({ length: 7 }, (_, i) =>
    format(addDays(currentMonday, i), "yyyy-MM-dd"),
  );

  const existingShift = weeklyShifts.find(
    (w) => w.weekStartDate === weekStartDate,
  );
  const [assignments, setAssignments] = useState<ShiftAssignment[]>(
    existingShift?.assignments ?? [],
  );
  const [status, setStatus] = useState<"draft" | "confirmed">(
    existingShift?.status ?? "draft",
  );

  // Understaffed detection: positions with no assignment for the day/period
  const understaffedMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const date of dates) {
      for (const pos of POSITIONS) {
        const weekend = isWeekend(date);
        if (pos.availableOn === "weekday" && weekend) continue;
        if (pos.availableOn === "weekend" && !weekend) continue;
        const key = `${date}-${pos.id}`;
        const hasAssignment = assignments.some(
          (a) => a.date === date && a.positionId === pos.id,
        );
        map[key] = !hasAssignment;
      }
    }
    return map;
  }, [assignments, dates]);

  const understaffedCount = Object.values(understaffedMap).filter(Boolean)
    .length;

  function handleGenerate() {
    const result = generateShifts(
      weekStartDate,
      staff,
      skillMatrix,
      availabilities,
    );
    setAssignments(result.assignments);
    setStatus("draft");
  }

  function handleUpdateAssignment(updated: ShiftAssignment) {
    setAssignments((prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a)),
    );
  }

  function handleRemoveAssignment(id: string) {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  }

  function handleConfirm() {
    const shift: WeeklyShift = {
      id: existingShift?.id ?? crypto.randomUUID(),
      weekStartDate,
      status: "confirmed",
      assignments,
    };
    onSave(shift);
    setStatus("confirmed");
  }

  function handleSaveDraft() {
    const shift: WeeklyShift = {
      id: existingShift?.id ?? crypto.randomUUID(),
      weekStartDate,
      status: "draft",
      assignments,
    };
    onSave(shift);
  }

  const groupedBySection = useMemo(() => {
    return {
      kitchen: POSITIONS.filter((p) => p.section === "kitchen"),
      hall: POSITIONS.filter((p) => p.section === "hall"),
    };
  }, []);

  const getAssignmentsForDateAndPosition = useCallback(
    (date: string, positionId: string) =>
      assignments.filter(
        (a) => a.date === date && a.positionId === positionId,
      ),
    [assignments],
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setCurrentMonday((d) => addDays(d, -7))
            }
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <span className="font-semibold">
            {format(currentMonday, "yyyy年M月d日", { locale: ja })} 〜{" "}
            {format(addDays(currentMonday, 6), "M月d日", { locale: ja })}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setCurrentMonday((d) => addDays(d, 7))
            }
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {understaffedCount > 0 && (
            <Badge variant="destructive">{understaffedCount} 未充足</Badge>
          )}
          {status === "confirmed" && (
            <Badge variant="default">確定済み</Badge>
          )}
          <Button variant="outline" size="sm" onClick={handleGenerate}>
            <MagicWandIcon className="mr-1 size-4" />
            自動生成
          </Button>
          <Button variant="outline" size="sm" onClick={handleSaveDraft}>
            下書き保存
          </Button>
          <Button size="sm" onClick={handleConfirm}>
            確定
          </Button>
        </div>
      </div>

      {/* Timeline grid */}
      <div className="overflow-x-auto rounded-lg border">
        {/* Time axis */}
        <div className="flex border-b bg-muted/30">
          <div className="w-40 shrink-0 px-3 py-2 text-xs font-medium text-muted-foreground">
            ポジション
          </div>
          <div className="relative flex-1 py-2">
            <div className="flex">
              {HOUR_MARKS.map((h) => (
                <div
                  key={h}
                  className="flex-1 text-center text-xs text-muted-foreground"
                >
                  {h}:00
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Date columns header */}
        <div className="flex border-b bg-muted/20">
          <div className="w-40 shrink-0" />
          <div className="flex flex-1">
            {dates.map((date) => {
              const d = new Date(date);
              const weekend = dateFnsIsWeekend(d);
              return (
                <div
                  key={date}
                  className={cn(
                    "flex-1 border-l px-1 py-1 text-center text-xs font-medium",
                    weekend ? "bg-[var(--shift-understaffed)]/20 text-orange-700" : "",
                  )}
                >
                  {format(d, "M/d (E)", { locale: ja })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Section: Kitchen */}
        <div className="border-b bg-[var(--color-shift-kitchen)]/10">
          <div className="flex items-center px-3 py-1.5">
            <span className="text-xs font-semibold text-muted-foreground">
              キッチン
            </span>
          </div>
        </div>
        {groupedBySection.kitchen.map((pos) => (
          <PositionRow
            key={pos.id}
            positionName={pos.name}
            dates={dates}
            positionId={pos.id}
            section="kitchen"
            availableOn={pos.availableOn}
            staff={staff}
            understaffedMap={understaffedMap}
            getAssignments={getAssignmentsForDateAndPosition}
            onUpdate={handleUpdateAssignment}
            onRemove={handleRemoveAssignment}
          />
        ))}

        {/* Section: Hall */}
        <div className="border-b bg-[var(--color-shift-hall)]/10">
          <div className="flex items-center px-3 py-1.5">
            <span className="text-xs font-semibold text-muted-foreground">
              ホール
            </span>
          </div>
        </div>
        {groupedBySection.hall.map((pos) => (
          <PositionRow
            key={pos.id}
            positionName={pos.name}
            dates={dates}
            positionId={pos.id}
            section="hall"
            availableOn={pos.availableOn}
            staff={staff}
            understaffedMap={understaffedMap}
            getAssignments={getAssignmentsForDateAndPosition}
            onUpdate={handleUpdateAssignment}
            onRemove={handleRemoveAssignment}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="size-3 rounded bg-[var(--color-shift-kitchen)]" />
          キッチン
        </div>
        <div className="flex items-center gap-1.5">
          <div className="size-3 rounded bg-[var(--color-shift-hall)]" />
          ホール
        </div>
        <div className="flex items-center gap-1.5">
          <div className="size-3 rounded bg-[var(--color-shift-understaffed)]" />
          未充足
        </div>
        <span>※ ブロッククリックで担当変更</span>
      </div>
    </div>
  );
}

type PositionRowProps = {
  positionName: string;
  positionId: string;
  dates: string[];
  section: "kitchen" | "hall";
  availableOn: "both" | "weekday" | "weekend";
  staff: Staff[];
  understaffedMap: Record<string, boolean>;
  getAssignments: (date: string, positionId: string) => ShiftAssignment[];
  onUpdate: (a: ShiftAssignment) => void;
  onRemove: (id: string) => void;
};

function PositionRow({
  positionName,
  positionId,
  dates,
  section,
  availableOn,
  staff,
  understaffedMap,
  getAssignments,
  onUpdate,
  onRemove,
}: PositionRowProps) {
  return (
    <div className="flex border-b last:border-0">
      <div className="flex w-40 shrink-0 items-center px-3 py-1 text-sm">
        <span className="truncate">{positionName}</span>
        {availableOn !== "both" && (
          <span className="ml-1 text-[10px] text-muted-foreground">
            {availableOn === "weekend" ? "土日" : "平日"}
          </span>
        )}
      </div>
      <div className="flex flex-1">
        {dates.map((date) => {
          const d = new Date(date);
          const weekend = dateFnsIsWeekend(d);
          const inactive =
            (availableOn === "weekday" && weekend) ||
            (availableOn === "weekend" && !weekend);
          const key = `${date}-${positionId}`;
          const understaffed = !inactive && understaffedMap[key];
          const dayAssignments = getAssignments(date, positionId);

          return (
            <div
              key={date}
              className={cn(
                "relative flex-1 border-l py-1",
                "min-h-[40px]",
                inactive ? "bg-muted/40" : "",
                understaffed ? "bg-[var(--color-shift-understaffed)]/20" : "",
              )}
            >
              {!inactive &&
                dayAssignments.map((a) => (
                  <ShiftBlock
                    key={a.id}
                    assignment={a}
                    staff={staff}
                    section={section}
                    dayStartMinutes={DAY_START_MIN}
                    dayEndMinutes={DAY_END_MIN}
                    onUpdate={onUpdate}
                    onRemove={onRemove}
                  />
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
