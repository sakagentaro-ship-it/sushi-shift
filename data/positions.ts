import type { Position } from "@/lib/types";

export const POSITIONS: Position[] = [
  // ─── Kitchen ─────────────────────────────────────────────────────────────
  {
    id: "k-neta",
    name: "ネタ",
    section: "kitchen",
    requiredSkill: "allowlist",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-koukaku",
    name: "高額",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-tennen",
    name: "天然",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-100en",
    name: "100円",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-maki",
    name: "巻き",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "weekend",
    maxPerSlot: 1,
  },
  {
    id: "k-gunkan",
    name: "軍艦",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-araiba",
    name: "洗い場",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "k-agemono",
    name: "揚げ物",
    section: "kitchen",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 2, // 土日祝は2人
  },
  {
    id: "k-take",
    name: "テイク",
    section: "kitchen",
    requiredSkill: "intermediate",
    availableOn: "both",
    maxPerSlot: 1,
  },
  // ─── Hall ─────────────────────────────────────────────────────────────────
  {
    id: "h-waiting",
    name: "ウェイティング",
    section: "hall",
    requiredSkill: "intermediate",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "h-register",
    name: "レジ",
    section: "hall",
    requiredSkill: "senior",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "h-30-50",
    name: "30-50",
    section: "hall",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "h-77",
    name: "77",
    section: "hall",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "h-drink",
    name: "ドリンク",
    section: "hall",
    requiredSkill: "anyone",
    availableOn: "both",
    maxPerSlot: 1,
  },
  {
    id: "h-take",
    name: "テイク",
    section: "hall",
    requiredSkill: "intermediate",
    availableOn: "weekend",
    maxPerSlot: 1,
  },
  {
    id: "h-50-60",
    name: "50-60",
    section: "hall",
    requiredSkill: "anyone",
    availableOn: "weekend",
    maxPerSlot: 1,
  },
];

export const POSITIONS_BY_ID = Object.fromEntries(
  POSITIONS.map((p) => [p.id, p]),
);

export const KITCHEN_POSITIONS = POSITIONS.filter(
  (p) => p.section === "kitchen",
);
export const HALL_POSITIONS = POSITIONS.filter((p) => p.section === "hall");
