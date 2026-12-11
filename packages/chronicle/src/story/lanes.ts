import type { ClinicalEvent, EventCategory, PatientStoryline } from '../core';

/**
 * Lanes
 */

export interface Lane {
  id: string;
  label: string;
  sub: string;
  group: 'category';
  events: ClinicalEvent[];
}

export interface LaneGroup {
  id: 'category';
  label: string;
  lanes: Lane[];
}

const CATEGORY_ORDER: { id: EventCategory; label: string }[] = [
  { id: 'disease', label: 'disease course' },
  { id: 'surgery', label: 'surgery' },
  { id: 'chemotherapy', label: 'medical therapy' },
  { id: 'radiation', label: 'radiation' },
  { id: 'status', label: 'vital status' },
];

export function buildLanes(story: PatientStoryline): LaneGroup[] {
  const dated = story.events.filter((e) => e.time.startDay != null);

  const category: Lane[] = CATEGORY_ORDER.map(({ id, label }) => {
    const events = dated.filter((e) => e.category === id);
    return { id: `cat:${id}`, label, sub: `${events.length}`, group: 'category' as const, events };
  }).filter((l) => l.events.length > 0);

  return [{ id: 'category', label: 'clinical record', lanes: category }];
}
