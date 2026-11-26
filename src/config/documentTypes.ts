import { Category } from '../types';

export interface FieldDef {
  key: string;
  label: string;
  placeholder?: string;
  numeric?: boolean;
}

export interface KindDef {
  id: string;
  label: string;
  category: Category;
  fields: FieldDef[];
}

// Never store full ID numbers: ID kinds only ask for the last digits.
const LAST4: FieldDef = { key: 'last4', label: 'Last 4 digits only', numeric: true };
const LAST4_CHARS: FieldDef = { key: 'last4', label: 'Last 4 characters only' };

export const KINDS: KindDef[] = [
  // medical
  { id: 'prescription', label: 'Prescription', category: 'medical', fields: [
    { key: 'doctor', label: 'Doctor' }, { key: 'hospital', label: 'Hospital / clinic' }, { key: 'medicines', label: 'Medicines' } ] },
  { id: 'lab_report', label: 'Lab report', category: 'medical', fields: [
    { key: 'test', label: 'Test name', placeholder: 'e.g. HbA1c' }, { key: 'result', label: 'Result' }, { key: 'lab', label: 'Lab' } ] },
  { id: 'discharge_summary', label: 'Discharge summary', category: 'medical', fields: [
    { key: 'hospital', label: 'Hospital' }, { key: 'reason', label: 'Reason for admission' } ] },
  { id: 'vaccination', label: 'Vaccination record', category: 'medical', fields: [
    { key: 'vaccine', label: 'Vaccine' }, { key: 'dose', label: 'Dose' } ] },
  { id: 'referral_letter', label: 'Referral letter', category: 'medical', fields: [
    { key: 'from', label: 'Referred by' }, { key: 'to', label: 'Referred to' } ] },
  { id: 'medical_other', label: 'Other medical', category: 'medical', fields: [] },

  // insurance
  { id: 'health_insurance', label: 'Health insurance', category: 'insurance', fields: [
    { key: 'insurer', label: 'Insurer' }, { key: 'policy_last4', label: 'Policy no. (last 4)' }, { key: 'cover', label: 'Sum insured' } ] },
  { id: 'vehicle_insurance', label: 'Vehicle insurance', category: 'insurance', fields: [
    { key: 'insurer', label: 'Insurer' }, { key: 'vehicle', label: 'Vehicle' }, { key: 'policy_last4', label: 'Policy no. (last 4)' } ] },
  { id: 'life_insurance', label: 'Life insurance', category: 'insurance', fields: [
    { key: 'insurer', label: 'Insurer' }, { key: 'policy_last4', label: 'Policy no. (last 4)' }, { key: 'premium', label: 'Premium amount' } ] },
  { id: 'insurance_other', label: 'Other insurance', category: 'insurance', fields: [] },

  // identity
  { id: 'aadhaar', label: 'Aadhaar', category: 'identity', fields: [LAST4] },
  { id: 'passport', label: 'Passport', category: 'identity', fields: [LAST4_CHARS, { key: 'place', label: 'Place of issue' }] },
  { id: 'pan', label: 'PAN card', category: 'identity', fields: [LAST4_CHARS] },
  { id: 'driving_licence', label: 'Driving licence', category: 'identity', fields: [LAST4_CHARS, { key: 'classes', label: 'Vehicle classes' }] },
  { id: 'voter_id', label: 'Voter ID', category: 'identity', fields: [LAST4_CHARS] },
  { id: 'birth_certificate', label: 'Birth certificate', category: 'identity', fields: [] },
  { id: 'identity_other', label: 'Other ID', category: 'identity', fields: [] },

  // legal
  { id: 'rental_agreement', label: 'Rental agreement', category: 'legal', fields: [
    { key: 'address', label: 'Property address' }, { key: 'landlord', label: 'Landlord' } ] },
  { id: 'affidavit', label: 'Affidavit', category: 'legal', fields: [{ key: 'purpose', label: 'Purpose' }] },
  { id: 'power_of_attorney', label: 'Power of attorney', category: 'legal', fields: [{ key: 'parties', label: 'Parties' }] },
  { id: 'legal_other', label: 'Other legal', category: 'legal', fields: [] },

  // financial
  { id: 'bank_statement', label: 'Bank statement', category: 'financial', fields: [
    { key: 'bank', label: 'Bank' }, { key: 'period', label: 'Period' } ] },
  { id: 'salary_slip', label: 'Salary slip', category: 'financial', fields: [
    { key: 'employer', label: 'Employer' }, { key: 'month', label: 'Month' } ] },
  { id: 'itr', label: 'Income tax return', category: 'financial', fields: [{ key: 'ay', label: 'Assessment year' }] },
  { id: 'loan_document', label: 'Loan document', category: 'financial', fields: [
    { key: 'lender', label: 'Lender' }, { key: 'emi', label: 'EMI amount' } ] },
  { id: 'financial_other', label: 'Other financial', category: 'financial', fields: [] },

  // property
  { id: 'sale_deed', label: 'Sale deed', category: 'property', fields: [{ key: 'address', label: 'Property address' }] },
  { id: 'property_tax', label: 'Property tax receipt', category: 'property', fields: [
    { key: 'address', label: 'Property address' }, { key: 'year', label: 'Year' } ] },
  { id: 'utility_bill', label: 'Utility bill', category: 'property', fields: [
    { key: 'provider', label: 'Provider' }, { key: 'month', label: 'Month' } ] },
  { id: 'property_other', label: 'Other property', category: 'property', fields: [] },

  // academic
  { id: 'marksheet', label: 'Marksheet', category: 'academic', fields: [
    { key: 'exam', label: 'Exam / class' }, { key: 'board', label: 'Board / university' }, { key: 'year', label: 'Year' } ] },
  { id: 'degree_certificate', label: 'Degree certificate', category: 'academic', fields: [
    { key: 'university', label: 'University' }, { key: 'year', label: 'Year' } ] },
  { id: 'transfer_certificate', label: 'Transfer certificate', category: 'academic', fields: [{ key: 'school', label: 'School' }] },
  { id: 'academic_other', label: 'Other academic', category: 'academic', fields: [] },
];

export const kindsFor = (category: Category): KindDef[] =>
  KINDS.filter(k => k.category === category);

export const findKind = (id: string | null | undefined): KindDef | undefined =>
  KINDS.find(k => k.id === id);

export const kindLabel = (id: string | null | undefined): string =>
  findKind(id)?.label ?? 'Document';
