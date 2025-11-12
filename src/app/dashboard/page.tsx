'use client';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getUserRole } from '@/lib/user-roles';
import { useFirestore } from '@/firebase';
import { UserRole } from '@/lib/types';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [role, setRole] = useState<UserRole | null>(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);

  useEffect(() => {
    if (isUserLoading || !firestore) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    getUserRole(user.uid, firestore)
      .then((userRole) => {
        setRole(userRole);
        setIsRoleLoading(false);
      })
      .catch(() => {
        // Handle error, maybe redirect to an error page or login
        setIsRoleLoading(false);
        router.replace('/login');
      });
  }, [user, isUserLoading, router, firestore]);

  useEffect(() => {
    if (isRoleLoading) return;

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
        // If role is not determined, redirect to login as a fallback.
        // This could also be a specific "role not assigned" page.
        router.replace('/login');
    }
  }, [role, isRoleLoading, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  );
}
