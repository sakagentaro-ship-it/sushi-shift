import { z } from "zod";

// ─── enums ───────────────────────────────────────────────────────────────────

export const EmploymentTypeSchema = z.enum([
  "パート",
  "アルバイト",
  "社員",
  "外国人",
]);
export type EmploymentType = z.infer<typeof EmploymentTypeSchema>;

export const SkillLevelSchema = z.enum(["新人", "中級", "上級"]);
export type SkillLevel = z.infer<typeof SkillLevelSchema>;

export const SectionSchema = z.enum(["kitchen", "hall"]);
export type Section = z.infer<typeof SectionSchema>;

export const RequiredSkillSchema = z.enum([
  "anyone",       // 誰でも可
  "intermediate", // 中級以上
  "senior",       // 上級のみ
  "allowlist",    // 許可リスト制（ネタ）
]);
export type RequiredSkill = z.infer<typeof RequiredSkillSchema>;

export const AvailableOnSchema = z.enum([
  "weekday",  // 平日のみ
  "weekend",  // 土日祝のみ
  "both",     // 毎日
]);
export type AvailableOn = z.infer<typeof AvailableOnSchema>;

// ─── Staff ───────────────────────────────────────────────────────────────────

export const StaffSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  employmentType: EmploymentTypeSchema,
  skillLevel: SkillLevelSchema,
  /** ネタポジションの許可リスト制 */
  isNetaAllowed: z.boolean().default(false),
  /** 外国人は週28h、それ以外は週40h */
  weeklyHoursLimit: z.number().int().positive().default(40),
});
export type Staff = z.infer<typeof StaffSchema>;

// ─── Position ────────────────────────────────────────────────────────────────

export const PositionSchema = z.object({
  id: z.string(),
  name: z.string(),
  section: SectionSchema,
  requiredSkill: RequiredSkillSchema,
  /** 平日のみ/土日祝のみ/毎日 */
  availableOn: AvailableOnSchema,
  /** 揚げ物のように土日祝は複数配置が必要な場合の最大人数 */
  maxPerSlot: z.number().int().positive().default(1),
});
export type Position = z.infer<typeof PositionSchema>;

// ─── SkillMatrix ─────────────────────────────────────────────────────────────

/** staffId × positionId → canWork */
export const SkillMatrixEntrySchema = z.object({
  staffId: z.string(),
  positionId: z.string(),
  canWork: z.boolean(),
});
export type SkillMatrixEntry = z.infer<typeof SkillMatrixEntrySchema>;

export type SkillMatrix = Record<string, Record<string, boolean>>;

// ─── Availability ────────────────────────────────────────────────────────────

export const AvailabilitySchema = z.object({
  id: z.string(),
  staffId: z.string(),
  /** YYYY-MM-DD */
  date: z.string(),
  /** HH:mm */
  startTime: z.string(),
  /** HH:mm */
  endTime: z.string(),
});
export type Availability = z.infer<typeof AvailabilitySchema>;

// ─── Shift ───────────────────────────────────────────────────────────────────

export const ShiftStatusSchema = z.enum(["draft", "confirmed"]);
export type ShiftStatus = z.infer<typeof ShiftStatusSchema>;

export const ShiftAssignmentSchema = z.object({
  id: z.string(),
  staffId: z.string(),
  positionId: z.string(),
  /** YYYY-MM-DD */
  date: z.string(),
  /** HH:mm */
  startTime: z.string(),
  /** HH:mm */
  endTime: z.string(),
  /** minutes — 0 if no break required */
  breakMinutes: z.number().int().min(0).default(0),
});
export type ShiftAssignment = z.infer<typeof ShiftAssignmentSchema>;

export const WeeklyShiftSchema = z.object({
  id: z.string(),
  /** YYYY-MM-DD of Monday */
  weekStartDate: z.string(),
  status: ShiftStatusSchema,
  assignments: z.array(ShiftAssignmentSchema),
});
export type WeeklyShift = z.infer<typeof WeeklyShiftSchema>;

// ─── Understaffed slot (output from generator) ───────────────────────────────

export const UnderstaffedSlotSchema = z.object({
  date: z.string(),
  positionId: z.string(),
  timePeriod: z.string(),
  required: z.number(),
  assigned: z.number(),
});
export type UnderstaffedSlot = z.infer<typeof UnderstaffedSlotSchema>;

// ─── Generator result ────────────────────────────────────────────────────────

export type GeneratorResult = {
  assignments: ShiftAssignment[];
  understaffedSlots: UnderstaffedSlot[];
};

// ─── App store shape ─────────────────────────────────────────────────────────

export type AppStore = {
  staff: Staff[];
  skillMatrix: SkillMatrix;
  availabilities: Availability[];
  weeklyShifts: WeeklyShift[];
};
