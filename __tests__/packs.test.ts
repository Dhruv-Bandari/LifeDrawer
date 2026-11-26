import { getTemplate } from '../src/config/packTemplates';
import { VaultDoc } from '../src/types';
import { DAY_MS } from '../src/utils/dates';
import {
  evaluatePack,
  readyCount,
  summaryLabel,
  shareText,
} from '../src/utils/packs';

const NOW = new Date(2026, 10, 22, 12).getTime();
const day = (n: number) => NOW + n * DAY_MS;

const make = (over: Partial<VaultDoc> & Pick<VaultDoc, 'id' | 'kind'>): VaultDoc => ({
  title: over.id,
  category: 'identity',
  personId: 'dad',
  notes: '',
  createdAt: 1,
  expiryDate: null,
  ...over,
});

const hospital = getTemplate('hospital')!;
const stateOf = (results: ReturnType<typeof evaluatePack>, slotId: string) =>
  results.find(r => r.slot.id === slotId)!.state;

describe('evaluatePack: slot states', () => {
  const docs: VaultDoc[] = [
    make({ id: 'aadhaar', kind: 'aadhaar' }),
    make({ id: 'ins', kind: 'health_insurance', expiryDate: day(-10) }),
    make({ id: 'lab', kind: 'lab_report' }),
    make({ id: 'rx', kind: 'prescription', expiryDate: day(5) }),
  ];
  const results = evaluatePack(hospital, 'dad', docs, {}, NOW);

  it('ready for a valid document', () => expect(stateOf(results, 'photo_id')).toBe('ready'));
  it('expired when the date has passed', () => expect(stateOf(results, 'insurance')).toBe('expired'));
  it('ready for reports', () => expect(stateOf(results, 'reports')).toBe('ready'));
  it('expiring within 30 days', () => expect(stateOf(results, 'prescription')).toBe('expiring'));
  it('missing when nothing matches', () => expect(stateOf(results, 'referral')).toBe('missing'));
  it('counts ready and expiring', () => expect(readyCount(results)).toBe(3));
  it('summary label', () => expect(summaryLabel(results)).toBe('3 of 5 ready'));
});

describe('evaluatePack: choosing documents', () => {
  it('prefers a valid document over a newer expired one', () => {
    const docs = [
      make({ id: 'old-valid', kind: 'health_insurance', createdAt: 1, expiryDate: day(100) }),
      make({ id: 'new-expired', kind: 'health_insurance', createdAt: 9, expiryDate: day(-5) }),
    ];
    const r = evaluatePack(hospital, 'dad', docs, {}, NOW);
    expect(r.find(x => x.slot.id === 'insurance')!.doc!.id).toBe('old-valid');
  });

  it('prefers the newest when both are valid', () => {
    const docs = [
      make({ id: 'a', kind: 'aadhaar', createdAt: 1 }),
      make({ id: 'b', kind: 'passport', createdAt: 5 }),
    ];
    const r = evaluatePack(hospital, 'dad', docs, {}, NOW);
    expect(r.find(x => x.slot.id === 'photo_id')!.doc!.id).toBe('b');
  });

  it('honours a manual choice', () => {
    const docs = [
      make({ id: 'a', kind: 'aadhaar', createdAt: 1 }),
      make({ id: 'b', kind: 'passport', createdAt: 5 }),
    ];
    const r = evaluatePack(hospital, 'dad', docs, { photo_id: 'a' }, NOW);
    expect(r.find(x => x.slot.id === 'photo_id')!.doc!.id).toBe('a');
  });

  it('ignores a manual choice that no longer fits the slot', () => {
    const docs = [make({ id: 'lab', kind: 'lab_report' }), make({ id: 'a', kind: 'aadhaar' })];
    const r = evaluatePack(hospital, 'dad', docs, { photo_id: 'lab' }, NOW);
    expect(r.find(x => x.slot.id === 'photo_id')!.doc!.id).toBe('a');
  });

  it('only uses documents of the pack person', () => {
    const docs = [make({ id: 'moms', kind: 'aadhaar', personId: 'mom' })];
    const r = evaluatePack(hospital, 'dad', docs, {}, NOW);
    expect(stateOf(r, 'photo_id')).toBe('missing');
  });

  it('lists every candidate, best first', () => {
    const docs = [
      make({ id: 'a', kind: 'aadhaar', createdAt: 1 }),
      make({ id: 'b', kind: 'pan', createdAt: 5 }),
    ];
    const r = evaluatePack(hospital, 'dad', docs, {}, NOW);
    expect(r.find(x => x.slot.id === 'photo_id')!.candidates.map(c => c.id)).toEqual(['b', 'a']);
  });
});

describe('templates', () => {
  it('every slot only accepts known kinds', () => {
    const { KINDS } = require('../src/config/documentTypes');
    const known = new Set(KINDS.map((k: { id: string }) => k.id));
    ['hospital', 'passport', 'bank_kyc'].forEach(id => {
      getTemplate(id)!.slots.forEach(s => s.accepts.forEach(a => expect(known.has(a)).toBe(true)));
    });
  });
});

describe('shareText', () => {
  it('summarises the pack', () => {
    const docs = [make({ id: 'aadhaar', kind: 'aadhaar', title: 'Aadhaar card' })];
    const text = shareText('Hospital admission - Dad', evaluatePack(hospital, 'dad', docs, {}, NOW));
    expect(text).toMatch(/1 of 5 ready/);
    expect(text).toMatch(/Photo ID: Aadhaar card/);
    expect(text).toMatch(/Doctor's referral letter: missing/);
  });
});
