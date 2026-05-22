"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Section, ShiftAssignment, Staff } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Cross2Icon } from "@radix-ui/react-icons";

type Props = {
  assignment: ShiftAssignment;
  staff: Staff[];
  section: Section;
  dayStartMinutes: number;
  dayEndMinutes: number;
  onUpdate: (updated: ShiftAssignment) => void;
  onRemove: (id: string) => void;
};

export function ShiftBlock({
  assignment,
  staff,
  section,
  dayStartMinutes,
  dayEndMinutes,
  onUpdate,
  onRemove,
}: Props) {
  const [editing, setEditing] = useState(false);

  const totalMinutes = dayEndMinutes - dayStartMinutes;
  const start =
    Math.max(
      0,
      (parseInt(assignment.startTime.split(":")[0]) * 60 +
        parseInt(assignment.startTime.split(":")[1])) -
        dayStartMinutes,
    ) / totalMinutes;
  const width =
    (parseInt(assignment.endTime.split(":")[0]) * 60 +
      parseInt(assignment.endTime.split(":")[1]) -
      (parseInt(assignment.startTime.split(":")[0]) * 60 +
        parseInt(assignment.startTime.split(":")[1]))) /
    totalMinutes;

  const staffMember = staff.find((s) => s.id === assignment.staffId);

  return (
    <div
      className="absolute top-1 bottom-1"
      style={{
        left: `${start * 100}%`,
        width: `${Math.max(width * 100, 2)}%`,
      }}
    >
      <div
        className={cn(
          "relative h-full rounded px-1.5 py-0.5 text-xs font-medium shadow-sm cursor-pointer transition-opacity hover:opacity-90",
          section === "kitchen"
            ? "bg-[var(--color-shift-kitchen)] text-foreground"
            : "bg-[var(--color-shift-hall)] text-foreground",
        )}
        onClick={() => setEditing(true)}
      >
        <span className="truncate block leading-tight">
          {staffMember?.name ?? "—"}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {assignment.startTime}〜{assignment.endTime}
          {assignment.breakMinutes > 0 && ` (休${assignment.breakMinutes}m)`}
        </span>
      </div>

      {editing && (
        <div className="absolute top-full left-0 z-50 mt-1 w-52 rounded-lg border bg-popover p-3 shadow-md">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium">担当変更</span>
            <button
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setEditing(false)}
            >
              <Cross2Icon className="size-3" />
            </button>
          </div>
          <Select
            value={assignment.staffId}
            onValueChange={(v) => {
              if (!v) return;
              onUpdate({ ...assignment, staffId: v });
              setEditing(false);
            }}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {staff.map((s) => (
                <SelectItem key={s.id} value={s.id} className="text-xs">
                  {s.name} ({s.skillLevel})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full text-xs text-destructive hover:text-destructive"
            onClick={() => {
              onRemove(assignment.id);
              setEditing(false);
            }}
          >
            割り当て削除
          </Button>
        </div>
      )}
    </div>
  );
}
