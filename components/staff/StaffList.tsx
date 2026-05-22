"use client";

import { useState } from "react";
import { PlusIcon, Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Staff } from "@/lib/types";
import { EmploymentTypeSchema, SkillLevelSchema } from "@/lib/types";

type Props = {
  staff: Staff[];
  onAdd: (s: Staff) => void;
  onUpdate: (s: Staff) => void;
  onDelete: (id: string) => void;
};

const emptyForm = (): Omit<Staff, "id"> => ({
  name: "",
  employmentType: "アルバイト",
  skillLevel: "新人",
  isNetaAllowed: false,
  weeklyHoursLimit: 40,
});

export function StaffList({ staff, onAdd, onUpdate, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Staff | null>(null);
  const [form, setForm] = useState(emptyForm());

  function openAdd() {
    setEditTarget(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(s: Staff) {
    setEditTarget(s);
    setForm({
      name: s.name,
      employmentType: s.employmentType,
      skillLevel: s.skillLevel,
      isNetaAllowed: s.isNetaAllowed,
      weeklyHoursLimit: s.weeklyHoursLimit,
    });
    setOpen(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editTarget) {
      onUpdate({ ...editTarget, ...form });
    } else {
      onAdd({
        id: crypto.randomUUID(),
        ...form,
        weeklyHoursLimit:
          form.employmentType === "外国人" ? 28 : 40,
      });
    }
    setOpen(false);
  }

  function handleEmploymentChange(v: string) {
    const employmentType = v as Staff["employmentType"];
    setForm((f) => ({
      ...f,
      employmentType,
      weeklyHoursLimit: employmentType === "外国人" ? 28 : 40,
    }));
  }

  const skillBadgeVariant = (level: Staff["skillLevel"]) => {
    if (level === "上級") return "default";
    if (level === "中級") return "secondary";
    return "outline";
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">スタッフ一覧</h2>
        <Button size="sm" onClick={openAdd}>
          <PlusIcon className="mr-1 size-4" />
          追加
        </Button>
      </div>

      {staff.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          スタッフが登録されていません
        </p>
      ) : (
        <div className="divide-y divide-border rounded-lg border">
          {staff.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-medium">{s.name}</span>
                <Badge variant={skillBadgeVariant(s.skillLevel)}>
                  {s.skillLevel}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {s.employmentType}
                </span>
                {s.isNetaAllowed && (
                  <Badge variant="outline" className="text-xs">
                    ネタ可
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  週{s.weeklyHoursLimit}h
                </span>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(s)}
                >
                  <Pencil1Icon className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(s.id)}
                >
                  <TrashIcon className="size-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "スタッフ編集" : "スタッフ追加"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">氏名</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="例：山田 太郎"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>雇用形態</Label>
              <Select
                value={form.employmentType}
                onValueChange={(v) => v && handleEmploymentChange(v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EmploymentTypeSchema.options.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>スキルレベル</Label>
              <Select
                value={form.skillLevel}
                onValueChange={(v) =>
                  v &&
                  setForm((f) => ({
                    ...f,
                    skillLevel: v as Staff["skillLevel"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SkillLevelSchema.options.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="neta"
                type="checkbox"
                checked={form.isNetaAllowed}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    isNetaAllowed: e.target.checked,
                  }))
                }
                className="size-4"
              />
              <Label htmlFor="neta">ネタポジション許可</Label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                キャンセル
              </Button>
              <Button onClick={handleSave} disabled={!form.name.trim()}>
                保存
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
