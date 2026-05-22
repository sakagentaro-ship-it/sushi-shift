"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  AppStore,
  Availability,
  SkillMatrix,
  Staff,
  WeeklyShift,
} from "./types";

const STORAGE_KEY = "sushi-shift-store";

const defaultStore: AppStore = {
  staff: [],
  skillMatrix: {},
  availabilities: [],
  weeklyShifts: [],
};

function loadStore(): AppStore {
  if (typeof window === "undefined") return defaultStore;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore;
    return JSON.parse(raw) as AppStore;
  } catch {
    return defaultStore;
  }
}

function saveStore(store: AppStore) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function useAppStore() {
  const [store, setStore] = useState<AppStore>(defaultStore);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setStore(loadStore());
    setMounted(true);
  }, []);

  const update = useCallback(
    (updater: (prev: AppStore) => AppStore, onSaved?: () => void) => {
      setStore((prev) => {
        const next = updater(prev);
        saveStore(next);
        onSaved?.();
        return next;
      });
    },
    [],
  );

  // ─── Staff operations ───────────────────────────────────────────────────

  const addStaff = useCallback(
    (s: Staff, onSaved?: () => void) =>
      update((prev) => ({ ...prev, staff: [...prev.staff, s] }), onSaved),
    [update],
  );

  const updateStaff = useCallback(
    (s: Staff, onSaved?: () => void) =>
      update(
        (prev) => ({
          ...prev,
          staff: prev.staff.map((x) => (x.id === s.id ? s : x)),
        }),
        onSaved,
      ),
    [update],
  );

  const deleteStaff = useCallback(
    (id: string, onSaved?: () => void) =>
      update((prev) => {
        const skillMatrix = { ...prev.skillMatrix };
        delete skillMatrix[id];
        return {
          ...prev,
          staff: prev.staff.filter((x) => x.id !== id),
          skillMatrix,
        };
      }, onSaved),
    [update],
  );

  // ─── Skill matrix ────────────────────────────────────────────────────────

  const setSkillMatrix = useCallback(
    (matrix: SkillMatrix) =>
      update((prev) => ({ ...prev, skillMatrix: matrix })),
    [update],
  );

  const toggleSkill = useCallback(
    (staffId: string, positionId: string, onSaved?: () => void) =>
      update((prev) => {
        const current = prev.skillMatrix[staffId]?.[positionId] ?? false;
        return {
          ...prev,
          skillMatrix: {
            ...prev.skillMatrix,
            [staffId]: {
              ...(prev.skillMatrix[staffId] ?? {}),
              [positionId]: !current,
            },
          },
        };
      }, onSaved),
    [update],
  );

  // ─── Availability ────────────────────────────────────────────────────────

  const setAvailabilities = useCallback(
    (avs: Availability[]) =>
      update((prev) => ({ ...prev, availabilities: avs })),
    [update],
  );

  const addAvailabilities = useCallback(
    (avs: Availability[]) =>
      update((prev) => ({
        ...prev,
        availabilities: [...prev.availabilities, ...avs],
      })),
    [update],
  );

  const clearAvailabilities = useCallback(
    () => update((prev) => ({ ...prev, availabilities: [] })),
    [update],
  );

  // ─── Weekly shifts ────────────────────────────────────────────────────────

  const saveWeeklyShift = useCallback(
    (shift: WeeklyShift) =>
      update((prev) => {
        const exists = prev.weeklyShifts.find((w) => w.id === shift.id);
        return {
          ...prev,
          weeklyShifts: exists
            ? prev.weeklyShifts.map((w) => (w.id === shift.id ? shift : w))
            : [...prev.weeklyShifts, shift],
        };
      }),
    [update],
  );

  const getWeeklyShift = useCallback(
    (weekStartDate: string) =>
      store.weeklyShifts.find((w) => w.weekStartDate === weekStartDate),
    [store.weeklyShifts],
  );

  return {
    ...store,
    mounted,
    addStaff,
    updateStaff,
    deleteStaff,
    setSkillMatrix,
    toggleSkill,
    setAvailabilities,
    addAvailabilities,
    clearAvailabilities,
    saveWeeklyShift,
    getWeeklyShift,
  };
}
