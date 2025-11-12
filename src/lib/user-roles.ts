'use client';

import {
  doc,
  getDoc,
  collectionGroup,
  query,
  where,
  getDocs,
  limit,
  Firestore,
} from 'firebase/firestore';

export type UserRole = 'agency' | 'worker' | 'client' | 'unknown';

/**
 * Determines the role of a user by checking their existence in different
 * Firestore collections. This is a client-side approach and may have
 * performance implications on a larger scale.
 *
 * @param {Firestore} firestore - The Firestore instance.
 * @param {string} uid - The user's UID.
 * @returns {Promise<UserRole>} The determined role of the user.
 */
export async function getUserRole(
  firestore: Firestore,
  uid: string
): Promise<UserRole> {
  // 1. Check if the user is an Agency
  const agencyRef = doc(firestore, 'agencies', uid);
  const agencySnap = await getDoc(agencyRef);
  if (agencySnap.exists()) {
    return 'agency';
  }

  // 2. Check if the user is a Worker
  const workersQuery = query(
    collectionGroup(firestore, 'workers'),
    where('id', '==', uid),
    limit(1)
  );
  const workerSnap = await getDocs(workersQuery);
  if (!workerSnap.empty) {
    return 'worker';
  }

  // 3. Check if the user is a Client
  const clientsQuery = query(
    collectionGroup(firestore, 'clients'),
    where('id', '==', uid),
    limit(1)
  );
  const clientSnap = await getDocs(clientsQuery);
  if (!clientSnap.empty) {
    return 'client';
  }

  return 'unknown';
}
