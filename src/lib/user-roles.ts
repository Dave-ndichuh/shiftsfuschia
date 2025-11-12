import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  Firestore,
} from 'firebase/firestore';
import { UserRole } from './types';

/**
 * Determines the role of a user based on their UID by checking various Firestore collections.
 * @param uid The user's unique ID.
 * @param firestore The Firestore instance.
 * @returns A promise that resolves to the user's role ('agency', 'worker', 'client') or null if not found.
 */
export async function getUserRole(
  uid: string,
  firestore: Firestore
): Promise<UserRole | null> {
  // 1. Check if the user is an agency owner.
  const agencyRef = doc(firestore, 'agencies', uid);
  const agencySnap = await getDoc(agencyRef);
  if (agencySnap.exists()) {
    return 'agency';
  }

  // 2. Check if the user is a worker.
  // We use a collection group query to search across all 'workers' subcollections.
  const workerQuery = query(
    collectionGroup(firestore, 'workers'),
    where('id', '==', uid),
    limit(1)
  );
  const workerSnap = await getDocs(workerQuery);
  if (!workerSnap.empty) {
    return 'worker';
  }

  // 3. Check if the user is a client.
  // We use a collection group query to search across all 'clients' subcollections.
  const clientQuery = query(
    collectionGroup(firestore, 'clients'),
    where('id', '==', uid),
    limit(1)
  );
  const clientSnap = await getDocs(clientQuery);
  if (!clientSnap.empty) {
    return 'client';
  }

  // If the user is not found in any of the roles, return null.
  return null;
}
