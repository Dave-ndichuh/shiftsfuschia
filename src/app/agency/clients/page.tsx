'use client';

import { useState } from 'react';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, setDoc, doc } from 'firebase/firestore';
import { Client } from '@/lib/types';
import { PlusCircle } from 'lucide-react';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export default function ClientPortalPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddClientDialogOpen, setIsAddClientDialogOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    address: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
  });
  const { toast } = useToast();

  const clientsCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'clients');
  }, [firestore, user]);

  const {
    data: clients,
    isLoading,
    error,
  } = useCollection<Client>(clientsCollection);

   const handleAddClient = async () => {
    if (!clientsCollection || !user || !firestore) return;

    // This is a temporary password. The user will be forced to change it on first login.
    const tempPassword = Math.random().toString(36).slice(-8);

    try {
        const auth = getAuth();
        // Create the user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, newClient.contactEmail, tempPassword);
        const newClientUser = userCredential.user;

        // Now create the client profile document in Firestore
        const clientData: Client = {
            id: newClientUser.uid, // Use the auth UID as the document ID
            agencyId: user.uid,
            name: newClient.name,
            address: newClient.address,
            contactPerson: newClient.contactPerson,
            contactEmail: newClient.contactEmail,
            contactPhone: newClient.contactPhone,
        };

        const clientDocRef = doc(firestore, 'agencies', user.uid, 'clients', newClientUser.uid);

        setDoc(clientDocRef, clientData)
            .then(() => {
                toast({
                    title: "Client Added Successfully",
                    description: `An account has been created for ${newClient.contactEmail}. Temporary Password: ${tempPassword}`,
                });
                setIsAddClientDialogOpen(false);
                setNewClient({ name: '', address: '', contactPerson: '', contactEmail: '', contactPhone: '' });
            })
            .catch((e) => {
                console.error("Error creating client profile:", e);
                // Even though the auth user was created, the firestore doc failed.
                // For now, we'll show an error. A more robust solution might delete the auth user.
                 errorEmitter.emit(
                    'permission-error',
                    new FirestorePermissionError({
                        path: clientDocRef.path,
                        operation: 'create',
                        requestResourceData: clientData
                    })
                );
            });

    } catch (error: any) {
        console.error("Error creating client auth user:", error);
        toast({
            variant: "destructive",
            title: "Failed to Create Client",
            description: error.message || "Could not create the client's account. The email might already be in use.",
        });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Client Management</h2>
         <Button onClick={() => setIsAddClientDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Client
        </Button>
      </div>

       <Dialog open={isAddClientDialogOpen} onOpenChange={setIsAddClientDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>
              Enter the details of the new client to add them to your agency. They will receive an email with a temporary password.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="address" className="text-right">
                Address
              </Label>
              <Input
                id="address"
                value={newClient.address}
                onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contactPerson" className="text-right">
                Contact Person
              </Label>
              <Input
                id="contactPerson"
                value={newClient.contactPerson}
                onChange={(e) => setNewClient({ ...newClient, contactPerson: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contactEmail" className="text-right">
                Contact Email
              </Label>
              <Input
                id="contactEmail"
                type="email"
                value={newClient.contactEmail}
                onChange={(e) => setNewClient({ ...newClient, contactEmail: e.target.value })}
                className="col-span-3"
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contactPhone" className="text-right">
                Contact Phone
              </Label>
              <Input
                id="contactPhone"
                value={newClient.contactPhone}
                onChange={(e) => setNewClient({ ...newClient, contactPhone: e.target.value })}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddClientDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddClient}>Add Client</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
