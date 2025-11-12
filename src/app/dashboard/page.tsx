'use client';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // This is a simplified redirect. In a real app, you'd check the user's role
    // and redirect them to the appropriate dashboard (e.g., /agency, /worker, /client).
    if (!isUserLoading) {
      if (user) {
        // For now, all users are redirected to the agency portal.
        router.replace('/agency');
      } else {
        router.replace('/login');
      }
    }
  }, [user, isUserLoading, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  );
}
