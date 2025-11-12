'use client';

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useCollection } from '@/firebase';
import { useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Worker } from '@/lib/types';
import { PlusCircle } from 'lucide-react';

export default function WorkerManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const workersCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'workers');
  }, [firestore, user]);

  const {
    data: workers,
    isLoading,
    error,
  } = useCollection<Worker>(workersCollection);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Worker Management</h2>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Worker
        </Button>
      </div>

      {isLoading && <p>Loading workers...</p>}
      {error && <p className="text-destructive">Error: {error.message}</p>}

      {workers && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Skills</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workers.map((worker) => (
              <TableRow key={worker.id}>
                <TableCell>
                  {worker.firstName} {worker.lastName}
                </TableCell>
                <TableCell>{worker.email}</TableCell>
                <TableCell>{worker.phone}</TableCell>
                <TableCell>{worker.skills?.join(', ')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
       {!isLoading && workers?.length === 0 && <div className="text-center text-muted-foreground mt-8">No workers found. Add a worker to get started.</div>}
    </div>
  );
}
