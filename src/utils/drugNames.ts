// Indian / INN generic names -> names used on US FDA labels (openFDA).
const US_NAMES: Record<string, string> = {
  paracetamol: 'acetaminophen',
  salbutamol: 'albuterol',
  adrenaline: 'epinephrine',
  noradrenaline: 'norepinephrine',
  frusemide: 'furosemide',
  lignocaine: 'lidocaine',
  glibenclamide: 'glyburide',
  rifampicin: 'rifampin',
  pethidine: 'meperidine',
  amoxycillin: 'amoxicillin',
  ciclosporin: 'cyclosporine',
};

export const toUsName = (term: string): string => {
  const t = term.trim();
  return US_NAMES[t.toLowerCase()] ?? t;
};
