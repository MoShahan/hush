/**
 * Schedule form overlap helpers.
 * Wraps `schedulesOverlap` for draft/edit candidates and formats user-facing warnings.
 */

import { schedulesOverlap } from '@/services/schedule';
import type { QuietSchedule } from '@/types/schedule';

type OverlapCandidate = {
  id?: string;
  startMinutes: number;
  endMinutes: number;
  days: number[];
  enabled: boolean;
};

function asProbe(candidate: OverlapCandidate): QuietSchedule {
  return {
    id: candidate.id ?? '__draft__',
    name: '',
    startMinutes: candidate.startMinutes,
    endMinutes: candidate.endMinutes,
    days: candidate.days,
    mode: 'silent',
    enabled: candidate.enabled,
    createdAt: 0,
    updatedAt: 0,
  };
}

/** Enabled schedules that share day/time with the candidate (excludes self by id). */
export function findOverlappingSchedules(
  candidate: OverlapCandidate,
  schedules: QuietSchedule[]
): QuietSchedule[] {
  if (!candidate.enabled || candidate.days.length === 0) {
    return [];
  }

  const probe = asProbe(candidate);
  return schedules.filter((other) => {
    if (candidate.id && other.id === candidate.id) {
      return false;
    }
    return schedulesOverlap(probe, other);
  });
}

/** User-facing overlap warning; null when there is no conflict. */
export function formatOverlapWarning(overlaps: QuietSchedule[]): string | null {
  if (overlaps.length === 0) {
    return null;
  }

  if (overlaps.length === 1) {
    return `Overlaps with "${overlaps[0].name}". Most quiet mode wins when both are active.`;
  }

  const names = overlaps.map((schedule) => schedule.name).join(', ');
  return `Overlaps with ${overlaps.length} schedules (${names}). Most quiet mode wins when both are active.`;
}
