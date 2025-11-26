'use client';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { UserRole } from '@/lib/types';
import { doc } from 'firebase/firestore';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  // Create a memoized reference to the user's role document
  const userRoleRef = useMemoFirebase(() => 
    user ? doc(firestore, 'users', user.uid) : null
  , [firestore, user]);

  // Use the useDoc hook to get the user's role
  const { data: userRole, isLoading: isRoleLoading } = useDoc<UserRole>(userRoleRef);

  useEffect(() => {
    // If user is not logged in and we're done checking, redirect to login
    if (!isUserLoading && !user) {
      router.replace('/login');
      return;
    }

    // If we have the user but are still waiting for their role, do nothing yet
    if (isUserLoading || isRoleLoading) {
      return;
    }

    // Once we have the role, redirect to the correct portal
    if (userRole?.role) {
      switch (userRole.role) {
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
          // Fallback if role is unknown or not set
          router.replace('/login');
          break;
      }
    } else if (!isRoleLoading && user) {
        // If role loading is finished and there's no role, they might be new
        // or an error occurred. Send to login as a safe fallback.
        router.replace('/login');
    }

  }, [user, isUserLoading, userRole, isRoleLoading, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  );
}
