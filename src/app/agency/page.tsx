'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';

export default function AgencyPage() {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    // We keep the redirect for seamless navigation for returning users.
    const timer = setTimeout(() => {
        router.replace('/agency/workers');
    }, 1500); // A short delay to allow users to click "Start Over" if needed.
    
    return () => clearTimeout(timer);
  }, [router]);

  const handleSignOut = () => {
    auth.signOut().then(() => {
        router.push('/');
    });
  };

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <h2 className="text-xl font-semibold">Loading Your Agency Dashboard...</h2>
        <p className="text-muted-foreground">You will be redirected shortly.</p>
        <div className="mt-4 p-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Need to start fresh or use a different account?</p>
            <Button variant="outline" onClick={handleSignOut}>
                Start Over / Log Out
            </Button>
        </div>
    </div>
  ); 
}
