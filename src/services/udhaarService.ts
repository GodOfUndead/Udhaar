import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { UdhaarEntry, UdhaarEntryInput } from '../types';
import { computeRemainingBalance, getTodayISO, sanitizeMoney } from '../utils/format';

const COLLECTION_PATH = 'udhaar_entries';
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function sanitizeDate(date: string | undefined): string {
  const trimmed = (date || '').trim();
  if (DATE_REGEX.test(trimmed)) return trimmed;
  return getTodayISO();
}

function sanitizeString(value: string | undefined, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

function generateEntryId(): string {
  const rand = Math.random().toString(36).substring(2, 8);
  const id = `udh-${Date.now()}-${rand}`;
  return ID_REGEX.test(id) ? id : `udh-${Date.now()}`;
}

function normalizeEntry(id: string, raw: Record<string, unknown>): UdhaarEntry {
  const udhaarDiya = sanitizeMoney(raw.udhaarDiya);
  const udhaarMila = sanitizeMoney(raw.udhaarMila);
  const paymentMade = sanitizeMoney(raw.paymentMade);
  const remainingBalance =
    raw.remainingBalance !== undefined
      ? sanitizeMoney(raw.remainingBalance)
      : computeRemainingBalance(udhaarDiya, udhaarMila, paymentMade);

  const createdAt = Number(raw.createdAt) > 0 ? Number(raw.createdAt) : Date.now();
  const updatedAt = Number(raw.updatedAt) > 0 ? Number(raw.updatedAt) : createdAt;

  return {
    id,
    name: sanitizeString(String(raw.name ?? ''), 120) || 'Unnamed Contact',
    mobileNumber: sanitizeString(String(raw.mobileNumber ?? ''), 20),
    date: sanitizeDate(typeof raw.date === 'string' ? raw.date : undefined),
    udhaarDiya,
    udhaarMila,
    paymentMade,
    remainingBalance,
    notes: sanitizeString(String(raw.notes ?? ''), 300),
    createdAt,
    updatedAt,
  };
}

export interface UdhaarSubscriptionCallbacks {
  onData: (entries: UdhaarEntry[]) => void;
  onSyncStatus?: (synced: boolean) => void;
  onError?: (error: Error) => void;
}

export function subscribeToUdhaarEntries(callbacks: UdhaarSubscriptionCallbacks): () => void {
  const q = query(
    collection(db, COLLECTION_PATH),
    orderBy('createdAt', 'desc'),
    limit(500)
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const items: UdhaarEntry[] = [];
      snapshot.forEach((docSnap) => {
        items.push(normalizeEntry(docSnap.id, docSnap.data() as Record<string, unknown>));
      });
      callbacks.onData(items);
      callbacks.onSyncStatus?.(true);
    },
    (error) => {
      callbacks.onSyncStatus?.(false);
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_PATH);
      } catch (wrapped) {
        if (callbacks.onError && wrapped instanceof Error) {
          callbacks.onError(wrapped);
        }
      }
    }
  );

  return unsubscribe;
}

export async function createUdhaarEntry(input: UdhaarEntryInput): Promise<UdhaarEntry> {
  const id = generateEntryId();
  const now = Date.now();
  const name = sanitizeString(input.name, 120);
  if (!name) {
    throw new Error('Contact name is required.');
  }

  const udhaarDiya = sanitizeMoney(input.udhaarDiya);
  const udhaarMila = sanitizeMoney(input.udhaarMila);
  const paymentMade = sanitizeMoney(input.paymentMade);
  const remainingBalance = sanitizeMoney(input.remainingBalance);

  const payload: UdhaarEntry = {
    id,
    name,
    mobileNumber: sanitizeString(input.mobileNumber, 20),
    date: sanitizeDate(input.date),
    udhaarDiya,
    udhaarMila,
    paymentMade,
    remainingBalance,
    notes: sanitizeString(input.notes, 300),
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, COLLECTION_PATH, id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_PATH}/${id}`);
  }
}

export async function updateUdhaarEntry(
  id: string,
  input: UdhaarEntryInput
): Promise<void> {
  const name = sanitizeString(input.name, 120);
  if (!name) {
    throw new Error('Contact name is required.');
  }

  const updatePayload = {
    name,
    mobileNumber: sanitizeString(input.mobileNumber, 20),
    date: sanitizeDate(input.date),
    udhaarDiya: sanitizeMoney(input.udhaarDiya),
    udhaarMila: sanitizeMoney(input.udhaarMila),
    paymentMade: sanitizeMoney(input.paymentMade),
    remainingBalance: sanitizeMoney(input.remainingBalance),
    notes: sanitizeString(input.notes, 300),
    updatedAt: Date.now(),
  };

  try {
    await updateDoc(doc(db, COLLECTION_PATH, id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_PATH}/${id}`);
  }
}

export async function deleteUdhaarEntry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_PATH}/${id}`);
  }
}
