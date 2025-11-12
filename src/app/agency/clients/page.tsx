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
import { Client } from '@/lib/types';
import { PlusCircle } from 'lucide-react';

export default function ClientPortalPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const clientsCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'clients');
  }, [firestore, user]);

  const {
    data: clients,
    isLoading,
    error,
  } = useCollection<Client>(clientsCollection);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Client Management</h2>
         <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Client
        </Button>
      </div>

      {isLoading && <p>Loading clients...</p>}
      {error && <p className="text-destructive">Error: {error.message}</p>}

      {clients && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Contact Person</TableHead>
              <TableHead>Contact Email</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell>{client.name}</TableCell>
                <TableCell>{client.address}</TableCell>
                <TableCell>{client.contactPerson}</TableCell>
                <TableCell>{client.contactEmail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {!isLoading && clients?.length === 0 && <div className="text-center text-muted-foreground mt-8">No clients found. Add a client to get started.</div>}
    </div>
  );
}
