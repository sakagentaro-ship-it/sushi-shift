"use client";

import { KITCHEN_POSITIONS, HALL_POSITIONS } from "@/data/positions";
import type { Position, SkillMatrix, Staff } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  staff: Staff[];
  skillMatrix: SkillMatrix;
  onToggle: (staffId: string, positionId: string) => void;
};

function canWork(
  staff: Staff,
  position: Position,
  matrix: SkillMatrix,
): boolean {
  return matrix[staff.id]?.[position.id] ?? false;
}

function PositionGroup({
  label,
  positions,
  staff,
  skillMatrix,
  onToggle,
}: {
  label: string;
  positions: Position[];
  staff: Staff[];
  skillMatrix: SkillMatrix;
  onToggle: (staffId: string, positionId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="sticky left-0 z-10 min-w-[120px] bg-muted/40 px-3 py-2 text-left font-medium">
                スタッフ
              </th>
              {positions.map((p) => (
                <th
                  key={p.id}
                  className="min-w-[72px] px-2 py-2 text-center font-medium"
                >
                  <div className="flex flex-col items-center gap-0.5">
                    <span>{p.name}</span>
                    {p.availableOn !== "both" && (
                      <span className="text-[10px] text-muted-foreground">
                        {p.availableOn === "weekend" ? "土日祝" : "平日"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="sticky left-0 z-10 bg-card px-3 py-2">
                  <div className="flex flex-col">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {s.skillLevel}
                    </span>
                  </div>
                </td>
                {positions.map((p) => {
                  const checked = canWork(s, p, skillMatrix);
                  return (
                    <td key={p.id} className="px-2 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggle(s.id, p.id)}
                        className={cn(
                          "size-4 cursor-pointer rounded accent-primary",
                        )}
                        title={`${s.name} / ${p.name}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StaffSkillMatrix({ staff, skillMatrix, onToggle }: Props) {
  if (staff.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        スタッフを先に登録してください
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">スキルマトリクス</h2>
      <PositionGroup
        label="キッチン"
        positions={KITCHEN_POSITIONS}
        staff={staff}
        skillMatrix={skillMatrix}
        onToggle={onToggle}
      />
      <PositionGroup
        label="ホール"
        positions={HALL_POSITIONS}
        staff={staff}
        skillMatrix={skillMatrix}
        onToggle={onToggle}
      />
    </div>
  );
}
