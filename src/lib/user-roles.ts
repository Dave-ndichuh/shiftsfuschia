import {
  doc,
  getDoc,
  Firestore,
} from 'firebase/firestore';
import { UserRole } from './types';

/**
 * Retrieves the role of a user from the `/users/{uid}` document.
 * @param uid The user's unique ID.
 * @param firestore The Firestore instance.
 * @returns A promise that resolves to the user's role document or null if not found.
 */
export async function getUserRole(
  uid: string,
  firestore: Firestore
): Promise<UserRole | null> {
  const userRoleRef = doc(firestore, 'users', uid);
  const userRoleSnap = await getDoc(userRoleRef);

  if (userRoleSnap.exists()) {
    return userRoleSnap.data() as UserRole;
  }

  // If the user document doesn't exist, they have no assigned role.
  return null;
}
