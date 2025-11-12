'use client';

import { useState, useMemo } from 'react';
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
import { collection, doc, setDoc } from 'firebase/firestore';
import { Worker, Feedback } from '@/lib/types';
import { PlusCircle, Star } from 'lucide-react';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';

export default function WorkerManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddWorkerDialogOpen, setIsAddWorkerDialogOpen] = useState(false);
  const [newWorker, setNewWorker] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    skills: '',
  });
  const { toast } = useToast();

  const workersCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'workers');
  }, [firestore, user]);

  const feedbackCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'feedback');
  }, [firestore, user]);

  const {
    data: workers,
    isLoading: isWorkersLoading,
    error: workersError,
  } = useCollection<Worker>(workersCollection);

  const {
    data: feedback,
    isLoading: isFeedbackLoading,
    error: feedbackError,
  } = useCollection<Feedback>(feedbackCollection);

  const workerRatings = useMemo(() => {
    if (!workers || !feedback) return new Map();

    const ratingsMap = new Map<string, { total: number; count: number }>();
    feedback.forEach(fb => {
      if (!ratingsMap.has(fb.workerId)) {
        ratingsMap.set(fb.workerId, { total: 0, count: 0 });
      }
      const current = ratingsMap.get(fb.workerId)!;
      current.total += fb.rating;
      current.count += 1;
    });

    const averageRatings = new Map<string, number>();
    ratingsMap.forEach((value, key) => {
      averageRatings.set(key, value.total / value.count);
    });

    return averageRatings;
  }, [workers, feedback]);


  const handleAddWorker = async () => {
    if (!workersCollection || !user || !firestore) return;
    
    const tempPassword = uuidv4();

    try {
        const auth = getAuth();
        const userCredential = await createUserWithEmailAndPassword(auth, newWorker.email, tempPassword);
        const newWorkerUser = userCredential.user;

        const workerData = {
            ...newWorker,
            agencyId: user.uid,
            id: newWorkerUser.uid,
            skills: newWorker.skills.split(',').map(s => s.trim()),
        };

        await setDoc(doc(firestore, 'agencies', user.uid, 'workers', newWorkerUser.uid), workerData);
        
        toast({
            title: "Worker Added",
            description: `Email: ${newWorker.email}, Temp Password: ${tempPassword}`,
        });

        setIsAddWorkerDialogOpen(false);
        setNewWorker({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            skills: '',
        });

    } catch (error: any) {
        console.error("Error creating worker:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: error.message,
        });
    }
  };

  const renderStars = (rating: number | undefined) => {
    if (rating === undefined) {
      return <span className="text-muted-foreground">No ratings</span>;
    }
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className="h-4 w-4 fill-primary text-primary" />
        ))}
        {/* Not implementing half-star for simplicity, but showing empty ones */}
        {[...Array(emptyStars + (halfStar ? 1: 0))].map((_, i) => (
          <Star key={`empty-${i}`} className="h-4 w-4 text-muted-foreground" />
        ))}
         <span className="text-xs text-muted-foreground ml-1">({rating.toFixed(1)})</span>
      </div>
    );
  };

  const isLoading = isWorkersLoading || isFeedbackLoading;
  const error = workersError || feedbackError;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Worker Management</h2>
        <Button onClick={() => setIsAddWorkerDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Worker
        </Button>
      </div>

      <Dialog open={isAddWorkerDialogOpen} onOpenChange={setIsAddWorkerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Worker</DialogTitle>
            <DialogDescription>
              Enter the details of the new worker to add them to your agency. They will receive an email with a temporary password.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="firstName" className="text-right">
                First Name
              </Label>
              <Input
                id="firstName"
                value={newWorker.firstName}
                onChange={(e) => setNewWorker({ ...newWorker, firstName: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="lastName" className="text-right">
                Last Name
              </Label>
              <Input
                id="lastName"
                value={newWorker.lastName}
                onChange={(e) => setNewWorker({ ...newWorker, lastName: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={newWorker.email}
                onChange={(e) => setNewWorker({ ...newWorker, email: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">
                Phone
              </Label>
              <Input
                id="phone"
                value={newWorker.phone}
                onChange={(e) => setNewWorker({ ...newWorker, phone: e.target.value })}
                className="col-span-3"
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skills" className="text-right">
                Skills
              </Label>
              <Input
                id="skills"
                placeholder="e.g. nursing, driving"
                value={newWorker.skills}
                onChange={(e) => setNewWorker({ ...newWorker, skills: e.target.value })}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddWorkerDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddWorker}>Add Worker</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              <TableHead>Average Rating</TableHead>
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
                <TableCell>{renderStars(workerRatings.get(worker.id))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
       {!isLoading && workers?.length === 0 && <div className="text-center text-muted-foreground mt-8">No workers found. Add a worker to get started.</div>}
    </div>
  );
}
