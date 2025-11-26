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
import { getAuth, sendSignInLinkToEmail } from 'firebase/auth';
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
    if (!clientsCollection || !user || !newClient.contactEmail || !newClient.name) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Client name and contact email are required.",
        });
        return;
    }

    // A client's ID *could* be their auth UID in the future, but for now, 
    // we invite them and they don't have a UID yet. So we generate one.
    // When they sign up, we'll need a way to associate their new UID with this client record.
    // For now, we'll use a generated ID and invite them.
    // The user role detection will have to be smart about this.
    const clientId = uuidv4(); 
    const clientData: Client = {
      id: clientId,
      agencyId: user.uid,
      name: newClient.name,
      address: newClient.address,
      contactPerson: newClient.contactPerson,
      contactEmail: newClient.contactEmail,
      contactPhone: newClient.contactPhone,
    };
    
    const clientRef = doc(clientsCollection, clientId);
    
    try {
      await setDoc(clientRef, clientData);
      
      const auth = getAuth();
      const actionCodeSettings = {
        // URL must be whitelisted in the Firebase Console.
        url: `${window.location.origin}/login`, 
        handleCodeInApp: true,
      };

      // We store the email in local storage for the device that initiated the invite.
      // This helps the login flow on the same device.
      await sendSignInLinkToEmail(auth, newClient.contactEmail, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', newClient.contactEmail);
      
      toast({
        title: "Client Added & Invite Sent",
        description: `An invitation email has been sent to ${newClient.contactEmail}.`,
      });

      setIsAddClientDialogOpen(false);
      setNewClient({ name: '', address: '', contactPerson: '', contactEmail: '', contactPhone: '' });

    } catch (error: any) {
       console.error("Error adding client or sending email:", error);
       if (error.code?.includes('permission-denied')) {
            errorEmitter.emit(
                'permission-error',
                new FirestorePermissionError({
                    path: clientRef.path,
                    operation: 'create',
                    requestResourceData: clientData
                })
            );
       } else {
            toast({
                variant: "destructive",
                title: "Failed to Add Client",
                description: error.message || "An unknown error occurred.",
            });
       }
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
              Enter the details of the new client. An email will be sent to their contact address to create an account and access their portal.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Client Name
              </Label>
              <Input
                id="name"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="col-span-3"
                placeholder="e.g. City General Hospital"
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
                placeholder="contact@facility.com"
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
            <Button onClick={handleAddClient}>Add & Invite Client</Button>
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
