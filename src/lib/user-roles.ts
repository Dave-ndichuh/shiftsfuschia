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
  // 1. Check if the user is an agency owner. This is a direct lookup by UID.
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
  // A client's auth UID is NOT their document ID upon creation.
  // Instead, the agency creates a client document with a generated ID and sends an invite to the client's email.
  // When the client signs in, we must find their corresponding document via their email.
  // To do this, we need the user's email, which we can only get from the auth object on the client-side,
  // or by querying all client documents. We will assume the check is done after login
  // and we have access to the user's email. This function might need to be called with the user object.
  // For now, this is a placeholder for how a client role would be detected.
  // A robust implementation would be to have a `user_roles` collection mapping UIDs to roles.
  // Given the current structure, we must query by UID. If the client's UID was added to their
  // document after first login, this would work. Let's assume that's a future step.
  // For now, let's check if the UID exists as a `clientId` in any task. This is inefficient but demonstrates the check.
  const taskQuery = query(
    collectionGroup(firestore, 'tasks'),
    where('clientId', '==', uid),
    limit(1)
  );
  const taskSnap = await getDocs(taskQuery);
  if (!taskSnap.empty) {
    return 'client';
  }
  
  // A better, but still imperfect, check if the task check fails.
  const userDocRef = doc(firestore, 'users', uid);
  const userDocSnap = await getDoc(userDocRef);
  if (userDocSnap.exists() && userDocSnap.data().role === 'client') {
      return 'client';
  }


  // If the user is not found in any of the roles, return null.
  return null;
}
