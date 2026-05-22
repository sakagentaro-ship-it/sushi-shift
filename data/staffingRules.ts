/**
 * 時間帯別・平日/土日祝別の必要人数定義。
 * generator.ts はこのルールを使って充足判定を行う。
 */

export type DayType = "weekday" | "weekend";

export type TimePeriod = {
  id: string;
  label: string;
  /** HH:mm */
  startTime: string;
  /** HH:mm */
  endTime: string;
  /** 対象セクション */
  section: "kitchen" | "hall";
  /** 平日/土日祝別の必要人数 */
  required: Record<DayType, number>;
  /** この時間帯に稼働するポジションID一覧（土日祝拡張分は weekendPositionIds で上書き） */
  positionIds: string[];
  weekendPositionIds?: string[];
};

export const TIME_PERIODS: TimePeriod[] = [
  // ─── Kitchen ──────────────────────────────────────────────────────────────
  {
    id: "k-prep",
    label: "仕込み",
    startTime: "09:00",
    endTime: "11:00",
    section: "kitchen",
    required: { weekday: 2, weekend: 2 },
    positionIds: ["k-neta", "k-koukaku"],
  },
  {
    id: "k-lunch",
    label: "ランチ",
    startTime: "11:00",
    endTime: "16:00",
    section: "kitchen",
    required: { weekday: 6, weekend: 9 },
    positionIds: [
      "k-neta",
      "k-koukaku",
      "k-tennen",
      "k-100en",
      "k-gunkan",
      "k-araiba",
      "k-agemono",
      "k-take",
    ],
    weekendPositionIds: [
      "k-neta",
      "k-koukaku",
      "k-tennen",
      "k-100en",
      "k-maki",
      "k-gunkan",
      "k-araiba",
      "k-agemono", // 2人
      "k-take",
    ],
  },
  {
    id: "k-off-peak",
    label: "閑散",
    startTime: "16:00",
    endTime: "17:00",
    section: "kitchen",
    required: { weekday: 2, weekend: 6 },
    positionIds: ["k-neta", "k-100en"],
    weekendPositionIds: [
      "k-neta",
      "k-koukaku",
      "k-tennen",
      "k-100en",
      "k-gunkan",
      "k-araiba",
    ],
  },
  {
    id: "k-dinner",
    label: "ディナー",
    startTime: "17:00",
    endTime: "22:30",
    section: "kitchen",
    required: { weekday: 6, weekend: 9 },
    positionIds: [
      "k-neta",
      "k-koukaku",
      "k-tennen",
      "k-100en",
      "k-gunkan",
      "k-araiba",
      "k-agemono",
      "k-take",
    ],
    weekendPositionIds: [
      "k-neta",
      "k-koukaku",
      "k-tennen",
      "k-100en",
      "k-maki",
      "k-gunkan",
      "k-araiba",
      "k-agemono",
      "k-take",
    ],
  },
  // ─── Hall ─────────────────────────────────────────────────────────────────
  {
    id: "h-prep",
    label: "準備",
    startTime: "10:00",
    endTime: "11:00",
    section: "hall",
    required: { weekday: 2, weekend: 2 },
    positionIds: ["h-waiting", "h-register"],
  },
  {
    id: "h-lunch",
    label: "ランチ",
    startTime: "11:00",
    endTime: "16:00",
    section: "hall",
    required: { weekday: 4, weekend: 7 },
    positionIds: ["h-waiting", "h-register", "h-30-50", "h-77"],
    weekendPositionIds: [
      "h-waiting",
      "h-register",
      "h-30-50",
      "h-77",
      "h-drink",
      "h-take",
      "h-50-60",
    ],
  },
  {
    id: "h-off-peak",
    label: "閑散",
    startTime: "16:00",
    endTime: "17:00",
    section: "hall",
    required: { weekday: 2, weekend: 4 },
    positionIds: ["h-register", "h-30-50"],
    weekendPositionIds: ["h-register", "h-30-50", "h-77", "h-drink"],
  },
  {
    id: "h-dinner",
    label: "ディナー",
    startTime: "17:00",
    endTime: "22:30",
    section: "hall",
    required: { weekday: 4, weekend: 7 },
    positionIds: ["h-waiting", "h-register", "h-30-50", "h-77"],
    weekendPositionIds: [
      "h-waiting",
      "h-register",
      "h-30-50",
      "h-77",
      "h-drink",
      "h-take",
      "h-50-60",
    ],
  },
];
