'use client';
import { useUser, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useCallback } from 'react';
import { getUserRole } from '@/lib/user-roles';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const handleRedirect = useCallback(
    async (uid: string) => {
      if (!firestore) return;

      const role = await getUserRole(firestore, uid);

      switch (role) {
        case 'agency':
          router.replace('/agency');
          break;
        case 'worker':
          router.replace('/worker');
          break;
        case 'client':
          router.replace('/client');
          break;
        default:
          // If role is unknown, maybe redirect to login or an error page
          console.warn(`Unknown role for user ${uid}. Redirecting to login.`);
          router.replace('/login');
          break;
      }
    },
    [firestore, router]
  );

  useEffect(() => {
    if (!isUserLoading) {
      if (user) {
        handleRedirect(user.uid);
      } else {
        router.replace('/login');
      }
    }
  }, [user, isUserLoading, router, handleRedirect]);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  );
}
