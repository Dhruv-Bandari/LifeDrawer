export const CATEGORIES = [
  'medical',
  'legal',
  'insurance',
  'financial',
  'property',
  'academic',
  'identity',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Person {
  id: string;
  name: string;
  relation: string;
  color: string;
  createdAt: number;
}

export interface VaultDoc {
  id: string;
  title: string;
  category: Category;
  kind: string; // e.g. 'aadhaar', 'lab_report' (see config/documentTypes.ts)
  personId?: string | null;
  notes: string;
  createdAt: number;
  expiryDate?: number | null; // epoch ms (start of day)
  fields?: Record<string, string>; // smart fields for this kind
  // Optional attachment, stored on the device.
  fileName?: string | null;
  fileUri?: string | null;
  fileType?: string | null;
  fileSize?: number | null;
}

export interface PackInstance {
  id: string;
  templateId: string;
  title: string;
  personId: string | null;
  assignments: Record<string, string>; // slotId -> documentId chosen by the user
  createdAt: number;
}

export interface EmergencyCard {
  bloodGroup: string;
  allergies: string;
  conditions: string;
  contactName: string;
  contactPhone: string;
  insurance: string;
}

export const EMPTY_EMERGENCY: EmergencyCard = {
  bloodGroup: '',
  allergies: '',
  conditions: '',
  contactName: '',
  contactPhone: '',
  insurance: '',
};
