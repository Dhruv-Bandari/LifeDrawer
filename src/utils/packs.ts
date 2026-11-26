import { VaultDoc } from '../types';
import { PackTemplate, Slot } from '../config/packTemplates';
import { daysUntil } from './dates';

export type SlotState = 'ready' | 'expiring' | 'expired' | 'missing';

export interface SlotResult {
  slot: Slot;
  state: SlotState;
  doc: VaultDoc | null; // the document currently used for this slot
  candidates: VaultDoc[]; // every document that could fill the slot, best first
  days: number | null; // days to expiry of `doc`, when it has an expiry date
}

export const EXPIRING_DAYS = 30;

export function stateForDoc(
  doc: VaultDoc,
  now: number,
): { state: SlotState; days: number | null } {
  if (doc.expiryDate == null) return { state: 'ready', days: null };
  const days = daysUntil(doc.expiryDate, now);
  if (days < 0) return { state: 'expired', days };
  if (days <= EXPIRING_DAYS) return { state: 'expiring', days };
  return { state: 'ready', days };
}

export function candidatesFor(
  slot: Slot,
  personId: string | null,
  docs: VaultDoc[],
): VaultDoc[] {
  return docs.filter(
    d =>
      slot.accepts.includes(d.kind) &&
      (personId === null || (d.personId ?? null) === personId),
  );
}

// Valid documents first, then the most recently added.
function compareDocs(a: VaultDoc, b: VaultDoc, now: number): number {
  const aExpired = stateForDoc(a, now).state === 'expired' ? 1 : 0;
  const bExpired = stateForDoc(b, now).state === 'expired' ? 1 : 0;
  if (aExpired !== bExpired) return aExpired - bExpired;
  return b.createdAt - a.createdAt;
}

export function evaluatePack(
  template: PackTemplate,
  personId: string | null,
  docs: VaultDoc[],
  assignments: Record<string, string>,
  now: number = Date.now(),
): SlotResult[] {
  return template.slots.map((slot): SlotResult => {
    const candidates = candidatesFor(slot, personId, docs).sort((a, b) =>
      compareDocs(a, b, now),
    );
    const wanted = assignments[slot.id];
    // A manual choice only counts while that document still fits the slot.
    const chosen = wanted ? candidates.find(c => c.id === wanted) : undefined;
    const doc = chosen ?? candidates[0] ?? null;
    if (!doc) return { slot, state: 'missing', doc: null, candidates, days: null };
    const { state, days } = stateForDoc(doc, now);
    return { slot, state, doc, candidates, days };
  });
}

export const readyCount = (results: SlotResult[]): number =>
  results.filter(r => r.state === 'ready' || r.state === 'expiring').length;

export const summaryLabel = (results: SlotResult[]): string =>
  `${readyCount(results)} of ${results.length} ready`;

export function shareText(title: string, results: SlotResult[]): string {
  const lines = results.map(r => {
    const mark = r.state === 'ready' ? '✓' : r.state === 'expiring' ? '!' : '✗';
    const name = r.doc ? r.doc.title : 'missing';
    const extra =
      r.state === 'expiring' ? ' (expiring soon)' : r.state === 'expired' ? ' (expired)' : '';
    return `${mark} ${r.slot.label}: ${name}${extra}`;
  });
  return [title, summaryLabel(results), ...lines].join('\n');
}
