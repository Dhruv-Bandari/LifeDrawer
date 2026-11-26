import { addItem } from './firebase';
import { PERSON_COLORS } from './colors';
import { DAY_MS } from './utils/dates';

// Dummy family + documents so every state (ready, expiring, expired, missing)
// shows up in Packs and Reminders. No real data, no files.
export async function seedSampleData(uid: string): Promise<void> {
  const now = Date.now();
  const inDays = (n: number) => now + n * DAY_MS;

  const person = (name: string, relation: string, i: number) =>
    addItem(uid, 'people', { name, relation, color: PERSON_COLORS[i % PERSON_COLORS.length], createdAt: now + i });

  const me = await person('Me', 'Self', 0);
  const mom = await person('Mom', 'Mother', 1);
  const dad = await person('Dad', 'Father', 2);

  interface Sample {
    personId: string;
    category: string;
    kind: string;
    title: string;
    expiryDate: number | null;
    fields?: Record<string, string>;
  }

  const samples: Sample[] = [
    // Me
    { personId: me, category: 'identity', kind: 'aadhaar', title: 'Aadhaar card', expiryDate: null, fields: { last4: '1234' } },
    { personId: me, category: 'identity', kind: 'passport', title: 'Passport', expiryDate: inDays(200), fields: { last4: 'X123', place: 'Panaji' } },
    { personId: me, category: 'identity', kind: 'pan', title: 'PAN card', expiryDate: null, fields: { last4: '456F' } },
    { personId: me, category: 'insurance', kind: 'health_insurance', title: 'Health insurance policy', expiryDate: inDays(18), fields: { insurer: 'Sample Insurer', policy_last4: '7788' } },
    { personId: me, category: 'academic', kind: 'marksheet', title: 'Class 12 marksheet', expiryDate: null, fields: { exam: 'Class 12', year: '2022' } },
    { personId: me, category: 'property', kind: 'utility_bill', title: 'Electricity bill', expiryDate: null, fields: { provider: 'Sample Power', month: 'October' } },
    { personId: me, category: 'medical', kind: 'lab_report', title: 'HbA1c report', expiryDate: null, fields: { test: 'HbA1c', result: '5.4%' } },
    // Mom
    { personId: mom, category: 'identity', kind: 'aadhaar', title: 'Aadhaar card', expiryDate: null, fields: { last4: '2345' } },
    { personId: mom, category: 'identity', kind: 'driving_licence', title: 'Driving licence', expiryDate: inDays(400), fields: { last4: '9012' } },
    { personId: mom, category: 'medical', kind: 'vaccination', title: 'Vaccination record', expiryDate: null, fields: { vaccine: 'Flu', dose: '1' } },
    { personId: mom, category: 'insurance', kind: 'health_insurance', title: 'Health insurance policy', expiryDate: inDays(120), fields: { insurer: 'Sample Insurer', policy_last4: '3344' } },
    // Dad: shows every pack state for "Hospital admission"
    { personId: dad, category: 'identity', kind: 'aadhaar', title: 'Aadhaar card', expiryDate: null, fields: { last4: '3456' } },
    { personId: dad, category: 'insurance', kind: 'health_insurance', title: 'Health insurance policy', expiryDate: inDays(-10), fields: { insurer: 'Sample Insurer', policy_last4: '5566' } },
    { personId: dad, category: 'medical', kind: 'lab_report', title: 'HbA1c report', expiryDate: null, fields: { test: 'HbA1c', result: '6.8%' } },
    { personId: dad, category: 'medical', kind: 'prescription', title: 'Prescription (valid till refill date)', expiryDate: inDays(5), fields: { doctor: 'Dr. Sample', medicines: 'Sample tablets' } },
  ];

  for (let i = 0; i < samples.length; i += 1) {
    const s = samples[i];
    await addItem(uid, 'documents', {
      ...s,
      fields: s.fields ?? {},
      notes: 'Sample document',
      createdAt: now + 10 + i,
      owner: uid,
      fileName: null,
      fileUri: null,
      fileType: null,
      fileSize: null,
    });
  }

  await addItem(uid, 'packs', {
    templateId: 'hospital',
    title: 'Hospital admission - Dad',
    personId: dad,
    assignments: {},
    createdAt: now + 100,
  });
  await addItem(uid, 'packs', {
    templateId: 'passport',
    title: 'Passport application - Me',
    personId: me,
    assignments: {},
    createdAt: now + 101,
  });
}
