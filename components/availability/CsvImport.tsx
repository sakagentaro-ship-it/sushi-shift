"use client";

import { useRef, useState } from "react";
import Papa from "papaparse";
import { UploadIcon, CheckCircledIcon, CrossCircledIcon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Availability, Staff } from "@/lib/types";

/**
 * Google Forms CSVのカラム形式（ユーザーがフォーム設計時に合わせる想定）:
 *   タイムスタンプ, 氏名, 日付 (YYYY/MM/DD), 開始時刻 (HH:MM), 終了時刻 (HH:MM)
 *
 * 柔軟にカラム名が違っても氏名・日付・開始・終了の4カラムを先頭から読む。
 */

type ParsedRow = {
  staffId: string;
  staffName: string;
  date: string;
  startTime: string;
  endTime: string;
  error?: string;
};

function normalizeDate(raw: string): string {
  // YYYY/MM/DD or YYYY-MM-DD → YYYY-MM-DD
  return raw.trim().replace(/\//g, "-");
}

function normalizeTime(raw: string): string {
  // HH:MM or H:MM → HH:MM
  const parts = raw.trim().split(":");
  if (parts.length !== 2) return raw.trim();
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
}

function parseRow(
  row: Record<string, string>,
  staff: Staff[],
  index: number,
): ParsedRow {
  const values = Object.values(row);
  // Skip timestamp if present (first column looks like datetime)
  let offset = 0;
  if (
    values[0] &&
    (values[0].includes("/") || values[0].includes(":")) &&
    values[0].length > 10
  ) {
    offset = 1;
  }

  const nameRaw = values[offset]?.trim() ?? "";
  const dateRaw = values[offset + 1]?.trim() ?? "";
  const startRaw = values[offset + 2]?.trim() ?? "";
  const endRaw = values[offset + 3]?.trim() ?? "";

  const matchedStaff = staff.find(
    (s) => s.name === nameRaw || s.name.replace(/\s/g, "") === nameRaw,
  );

  if (!matchedStaff) {
    return {
      staffId: "",
      staffName: nameRaw,
      date: dateRaw,
      startTime: startRaw,
      endTime: endRaw,
      error: `行${index + 2}: 「${nameRaw}」はスタッフ一覧にいません`,
    };
  }

  const date = normalizeDate(dateRaw);
  const startTime = normalizeTime(startRaw);
  const endTime = normalizeTime(endRaw);

  if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return {
      staffId: matchedStaff.id,
      staffName: nameRaw,
      date,
      startTime,
      endTime,
      error: `行${index + 2}: 日付フォーマット不正 (${dateRaw})`,
    };
  }

  return { staffId: matchedStaff.id, staffName: nameRaw, date, startTime, endTime };
}

type Props = {
  staff: Staff[];
  onImport: (availabilities: Availability[]) => void;
  onClear: () => void;
  currentCount: number;
};

export function CsvImport({ staff, onImport, onClear, currentCount }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [imported, setImported] = useState(false);

  function handleFile(file: File) {
    setFileName(file.name);
    setImported(false);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const rows = result.data.map((row, i) => parseRow(row, staff, i));
        setPreview(rows);
      },
    });
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleConfirmImport() {
    const valid = preview.filter((r) => !r.error);
    const avs: Availability[] = valid.map((r) => ({
      id: crypto.randomUUID(),
      staffId: r.staffId,
      date: r.date,
      startTime: r.startTime,
      endTime: r.endTime,
    }));
    onImport(avs);
    setPreview([]);
    setFileName("");
    setImported(true);
  }

  const errorRows = preview.filter((r) => r.error);
  const validRows = preview.filter((r) => !r.error);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">希望日時 CSV 取り込み</h2>
          <p className="text-sm text-muted-foreground">
            Google フォームからエクスポートした CSV をアップロードしてください
          </p>
        </div>
        {currentCount > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{currentCount} 件登録済み</Badge>
            <Button variant="outline" size="sm" onClick={onClear}>
              クリア
            </Button>
          </div>
        )}
      </div>

      {/* CSV format guide */}
      <div className="rounded-lg border bg-muted/30 p-4 text-sm">
        <p className="mb-1 font-medium">CSVのカラム形式（Google フォームの設計例）</p>
        <p className="font-mono text-xs text-muted-foreground">
          タイムスタンプ, 氏名, 日付 (YYYY/MM/DD), 開始時刻 (HH:MM), 終了時刻
          (HH:MM)
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          ※ タイムスタンプ列は自動スキップ。氏名はスタッフ一覧の名前と一致する必要があります。
        </p>
      </div>

      {/* Drop zone */}
      <div
        className="flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:bg-muted/20"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
      >
        <UploadIcon className="size-8 text-muted-foreground" />
        <div className="text-center">
          <p className="font-medium">CSVファイルをドロップ</p>
          <p className="text-sm text-muted-foreground">またはクリックして選択</p>
        </div>
        {fileName && (
          <Badge variant="outline" className="text-xs">
            {fileName}
          </Badge>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {/* Preview */}
      {preview.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">プレビュー</span>
            <Badge variant="secondary">{validRows.length} 件有効</Badge>
            {errorRows.length > 0 && (
              <Badge variant="destructive">{errorRows.length} 件エラー</Badge>
            )}
          </div>

          {errorRows.length > 0 && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <p className="mb-1 text-sm font-medium text-destructive">
                以下の行はインポートされません
              </p>
              <ul className="flex flex-col gap-1">
                {errorRows.map((r, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-1.5 text-xs text-destructive"
                  >
                    <CrossCircledIcon className="size-3 shrink-0" />
                    {r.error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-3 py-2 text-left">氏名</th>
                  <th className="px-3 py-2 text-left">日付</th>
                  <th className="px-3 py-2 text-left">開始</th>
                  <th className="px-3 py-2 text-left">終了</th>
                  <th className="px-3 py-2 text-left">状態</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 30).map((r, i) => (
                  <tr
                    key={i}
                    className={`border-b last:border-0 ${r.error ? "bg-destructive/5" : ""}`}
                  >
                    <td className="px-3 py-1.5">{r.staffName}</td>
                    <td className="px-3 py-1.5 font-mono text-xs">
                      {r.date}
                    </td>
                    <td className="px-3 py-1.5 font-mono text-xs">
                      {r.startTime}
                    </td>
                    <td className="px-3 py-1.5 font-mono text-xs">
                      {r.endTime}
                    </td>
                    <td className="px-3 py-1.5">
                      {r.error ? (
                        <CrossCircledIcon className="size-4 text-destructive" />
                      ) : (
                        <CheckCircledIcon className="size-4 text-green-600" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 30 && (
              <p className="px-3 py-2 text-xs text-muted-foreground">
                他 {preview.length - 30} 件…
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleConfirmImport}
              disabled={validRows.length === 0}
            >
              {validRows.length} 件をインポート
            </Button>
          </div>
        </div>
      )}

      {imported && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <CheckCircledIcon className="size-4" />
          インポートが完了しました
        </div>
      )}
    </div>
  );
}
