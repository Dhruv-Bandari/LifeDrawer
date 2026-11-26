import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from '@react-native-firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from '@react-native-firebase/firestore';

// ---------- Auth ----------
export const currentUid = (): string | undefined => getAuth().currentUser?.uid;
export const currentEmail = (): string | null => getAuth().currentUser?.email ?? null;

export const watchAuth = (cb: (user: { uid: string } | null) => void) =>
  onAuthStateChanged(getAuth(), cb);

export const register = (email: string, password: string) =>
  createUserWithEmailAndPassword(getAuth(), email, password);

export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(getAuth(), email, password);

export const logout = () => signOut(getAuth());

// ---------- Firestore: everything lives under users/{uid}/<name> ----------
const col = (uid: string, name: string) => collection(getFirestore(), 'users', uid, name);
const ref = (uid: string, name: string, id: string) =>
  doc(getFirestore(), 'users', uid, name, id);

export function watchList<T>(
  uid: string,
  name: string,
  orderField: string,
  direction: 'asc' | 'desc',
  onData: (items: T[]) => void,
  onError: () => void,
): () => void {
  const q = query(col(uid, name), orderBy(orderField, direction));
  return onSnapshot(
    q,
    snap => onData(snap.docs.map(d => ({ id: d.id, ...(d.data() as object) }) as unknown as T)),
    onError,
  );
}

export function watchDocument<T>(
  uid: string,
  name: string,
  id: string,
  onData: (item: T | null) => void,
): () => void {
  return onSnapshot(
    ref(uid, name, id),
    snap => {
      const data = snap.data();
      onData(data ? ({ id: snap.id, ...data } as unknown as T) : null);
    },
    () => onData(null),
  );
}

// Firestore rejects undefined values, so always pass null for "empty".
export async function addItem(uid: string, name: string, data: object): Promise<string> {
  const created = await addDoc(col(uid, name), data as any);
  return created.id;
}

export const updateItem = (uid: string, name: string, id: string, data: object) =>
  updateDoc(ref(uid, name, id), data as any);

export const saveItem = (uid: string, name: string, id: string, data: object) =>
  setDoc(ref(uid, name, id), data as any, { merge: true });

export const deleteItem = (uid: string, name: string, id: string) =>
  deleteDoc(ref(uid, name, id));
