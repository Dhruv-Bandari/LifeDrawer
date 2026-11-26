import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { watchList, watchDocument } from '../firebase';
import {
  EMPTY_EMERGENCY,
  EmergencyCard,
  PackInstance,
  Person,
  VaultDoc,
} from '../types';

interface Vault {
  uid: string;
  people: Person[];
  docs: VaultDoc[];
  packs: PackInstance[];
  emergency: EmergencyCard;
  loading: boolean;
}

const VaultContext = createContext<Vault>({
  uid: '',
  people: [],
  docs: [],
  packs: [],
  emergency: EMPTY_EMERGENCY,
  loading: true,
});

export const useVault = () => useContext(VaultContext);

// One set of Firestore listeners for the whole signed-in app.
export function VaultProvider({ uid, children }: { uid: string; children: React.ReactNode }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [docs, setDocs] = useState<VaultDoc[]>([]);
  const [packs, setPacks] = useState<PackInstance[]>([]);
  const [emergency, setEmergency] = useState<EmergencyCard>(EMPTY_EMERGENCY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const stops = [
      watchList<Person>(uid, 'people', 'createdAt', 'asc', setPeople, () => {}),
      watchList<VaultDoc>(
        uid,
        'documents',
        'createdAt',
        'desc',
        d => {
          setDocs(d);
          setLoading(false);
        },
        () => setLoading(false),
      ),
      watchList<PackInstance>(uid, 'packs', 'createdAt', 'desc', setPacks, () => {}),
      watchDocument<EmergencyCard>(uid, 'profile', 'emergency', item =>
        setEmergency(item ? { ...EMPTY_EMERGENCY, ...item } : EMPTY_EMERGENCY),
      ),
    ];
    return () => stops.forEach(stop => stop());
  }, [uid]);

  const value = useMemo(
    () => ({ uid, people, docs, packs, emergency, loading }),
    [uid, people, docs, packs, emergency, loading],
  );
  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}
