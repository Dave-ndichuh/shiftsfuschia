'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AgencyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/agency/workers');
  }, [router]);

  return null; 
}
