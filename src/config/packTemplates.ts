export interface Slot {
  id: string;
  label: string;
  accepts: string[]; // document kind ids (see documentTypes.ts)
  hint?: string;
}

export interface PackTemplate {
  id: string;
  title: string;
  description: string;
  emoji: string;
  source: string; // shown in the app so users know how reliable the list is
  slots: Slot[];
}

export const PACK_TEMPLATES: PackTemplate[] = [
  {
    id: 'hospital',
    title: 'Hospital admission',
    description: 'Papers a hospital usually asks for when admitting a patient.',
    emoji: '🏥',
    source: 'Typical list, not an official one. Hospitals differ, so confirm with the hospital.',
    slots: [
      { id: 'photo_id', label: 'Photo ID', accepts: ['aadhaar', 'passport', 'driving_licence', 'voter_id', 'pan'] },
      { id: 'insurance', label: 'Health insurance card / policy', accepts: ['health_insurance'] },
      { id: 'reports', label: 'Previous reports', accepts: ['lab_report', 'discharge_summary'] },
      { id: 'prescription', label: 'Current prescription', accepts: ['prescription'] },
      { id: 'referral', label: "Doctor's referral letter", accepts: ['referral_letter'] },
    ],
  },
  {
    id: 'passport',
    title: 'Passport application',
    description: 'Proofs of address, date of birth and identity for a fresh passport.',
    emoji: '🛂',
    source:
      'Based on public guides to the Passport Seva list. The official list depends on the application type, so check the Document Advisor on the Passport Seva website.',
    slots: [
      { id: 'address', label: 'Proof of address', accepts: ['aadhaar', 'utility_bill', 'rental_agreement', 'bank_statement', 'voter_id'] },
      { id: 'dob', label: 'Proof of date of birth', accepts: ['birth_certificate', 'marksheet', 'transfer_certificate', 'pan', 'aadhaar', 'driving_licence'] },
      { id: 'photo_id', label: 'Photo ID', accepts: ['aadhaar', 'pan', 'voter_id', 'driving_licence'] },
    ],
  },
  {
    id: 'bank_kyc',
    title: 'Bank account KYC',
    description: 'Documents for opening a bank account.',
    emoji: '🏦',
    source:
      "Based on RBI's FAQs on the Master Direction on KYC (June 2025): one officially valid document, plus PAN or Form 60. Banks may ask for more.",
    slots: [
      { id: 'ovd', label: 'Officially valid document', accepts: ['passport', 'driving_licence', 'aadhaar', 'voter_id'] },
      { id: 'pan', label: 'PAN card (or Form 60)', accepts: ['pan'] },
      {
        id: 'address',
        label: 'Current address proof',
        accepts: ['utility_bill', 'property_tax'],
        hint: 'Only needed if your ID shows an old address. A utility bill should be under 2 months old.',
      },
    ],
  },
];

export const getTemplate = (id: string): PackTemplate | undefined =>
  PACK_TEMPLATES.find(t => t.id === id);
