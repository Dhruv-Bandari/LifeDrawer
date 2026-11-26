import { toUsName } from '../src/utils/drugNames';

describe('toUsName', () => {
  it('translates paracetamol', () => expect(toUsName('paracetamol')).toBe('acetaminophen'));
  it('ignores case and spaces', () => expect(toUsName('  Paracetamol ')).toBe('acetaminophen'));
  it('translates salbutamol', () => expect(toUsName('Salbutamol')).toBe('albuterol'));
  it('leaves unknown names alone', () => expect(toUsName('metformin')).toBe('metformin'));
});
