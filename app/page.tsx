"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { StaffList } from "@/components/staff/StaffList";
import { StaffSkillMatrix } from "@/components/staff/StaffSkillMatrix";
import { CsvImport } from "@/components/availability/CsvImport";
import { ShiftTimeline } from "@/components/shift/ShiftTimeline";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { CheckIcon } from "@radix-ui/react-icons";

type Tab = "staff" | "availability" | "shift";

const TABS: { id: Tab; label: string }[] = [
  { id: "staff", label: "スタッフ管理" },
  { id: "availability", label: "希望日時取り込み" },
  { id: "shift", label: "シフト作成" },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("shift");
  const store = useAppStore();
  const { toast, show: showToast } = useToast();

  if (!store.mounted) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-muted-foreground text-sm">読み込み中…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Topbar */}
      <header className="border-b bg-card px-6 py-3">
        <div className="flex items-center gap-4">
          <h1 className="text-base font-semibold">シフト管理ツール</h1>
          <Separator orientation="vertical" className="h-5" />
          <nav className="flex gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-6">
        {activeTab === "staff" && (
          <div className="mx-auto flex max-w-5xl flex-col gap-8">
            <StaffList
              staff={store.staff}
              onAdd={(s) => store.addStaff(s, () => showToast("スタッフを保存しました"))}
              onUpdate={(s) => store.updateStaff(s, () => showToast("スタッフを更新しました"))}
              onDelete={(id) => store.deleteStaff(id, () => showToast("スタッフを削除しました", "error"))}
            />
            <Separator />
            <StaffSkillMatrix
              staff={store.staff}
              skillMatrix={store.skillMatrix}
              onToggle={(staffId, positionId) =>
                store.toggleSkill(staffId, positionId, () => showToast("スキルを保存しました"))
              }
            />
          </div>
        )}

        {activeTab === "availability" && (
          <div className="mx-auto max-w-3xl">
            <CsvImport
              staff={store.staff}
              onImport={store.addAvailabilities}
              onClear={store.clearAvailabilities}
              currentCount={store.availabilities.length}
            />
          </div>
        )}

        {activeTab === "shift" && (
          <div className="mx-auto max-w-full">
            {store.staff.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <p className="text-muted-foreground">
                  まずスタッフを登録してください
                </p>
                <button
                  className="text-sm text-primary underline"
                  onClick={() => setActiveTab("staff")}
                >
                  スタッフ管理へ
                </button>
              </div>
            ) : (
              <ShiftTimeline
                staff={store.staff}
                skillMatrix={store.skillMatrix}
                availabilities={store.availabilities}
                weeklyShifts={store.weeklyShifts}
                onSave={store.saveWeeklyShift}
              />
            )}
          </div>
        )}
      </main>

      {/* Toast notification */}
      {toast && (
        <div
          className={cn(
            "fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg transition-all",
            toast.type === "success"
              ? "bg-primary text-primary-foreground"
              : "bg-destructive text-destructive-foreground",
          )}
        >
          <CheckIcon className="size-4 shrink-0" />
          {toast.message}
        </div>
      )}
    </div>
  );
}
