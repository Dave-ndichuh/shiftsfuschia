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
import { collection, doc, setDoc, query, where } from 'firebase/firestore';
import { Worker, Feedback, Certification } from '@/lib/types';
import { PlusCircle, Star, Award, BadgeCheck } from 'lucide-react';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export default function WorkerManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddWorkerDialogOpen, setIsAddWorkerDialogOpen] = useState(false);
  const [isCertDialogOpen, setIsCertDialogOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [newWorker, setNewWorker] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    skills: '',
    hourlyRate: 0,
  });

  const [newCertification, setNewCertification] = useState({
    name: '',
    issuingOrganization: '',
  });
  const [issueDate, setIssueDate] = useState<Date | undefined>();
  const [expirationDate, setExpirationDate] = useState<Date | undefined>();


  const { toast } = useToast();

  const workersCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'workers');
  }, [firestore, user]);

  const feedbackCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'feedback');
  }, [firestore, user]);

  const certificationsCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'certifications');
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

  const workerCertsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedWorker) return null;
    return query(certificationsCollection!, where('workerId', '==', selectedWorker.id));
  }, [firestore, selectedWorker, certificationsCollection]);

  const { data: certifications } = useCollection<Certification>(workerCertsQuery);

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

  const handleOpenCertDialog = (worker: Worker) => {
    setSelectedWorker(worker);
    setIsCertDialogOpen(true);
  };


  const handleAddWorker = async () => {
    if (!workersCollection || !user || !firestore) return;
    
    const tempPassword = Math.random().toString(36).slice(-8);

    try {
        const auth = getAuth();
        const userCredential = await createUserWithEmailAndPassword(auth, newWorker.email, tempPassword);
        const newWorkerUser = userCredential.user;

        const workerData: Worker = {
            id: newWorkerUser.uid,
            agencyId: user.uid,
            firstName: newWorker.firstName,
            lastName: newWorker.lastName,
            email: newWorker.email,
            phone: newWorker.phone,
            skills: newWorker.skills.split(',').map(s => s.trim()).filter(Boolean),
            hourlyRate: Number(newWorker.hourlyRate) || 0,
        };

        const workerDocRef = doc(firestore, 'agencies', user.uid, 'workers', newWorkerUser.uid);
        
        setDoc(workerDocRef, workerData)
          .then(() => {
            toast({
                title: "Worker Added",
                description: `Account created for ${newWorker.email}. Temporary Password: ${tempPassword}`,
            });
            setIsAddWorkerDialogOpen(false);
            setNewWorker({ firstName: '', lastName: '', email: '', phone: '', skills: '', hourlyRate: 0 });
          })
          .catch((e) => {
            console.error("Error creating worker profile:", e);
             errorEmitter.emit(
                'permission-error',
                new FirestorePermissionError({
                    path: workerDocRef.path,
                    operation: 'create',
                    requestResourceData: workerData
                })
            );
          });
    } catch (error: any) {
        console.error("Error creating worker auth user:", error);
        toast({
            variant: "destructive",
            title: "Failed to Create Worker",
            description: error.message || "Could not create worker account. The email might already be in use.",
        });
    }
  };

  const handleAddCertification = async () => {
    if (!firestore || !user || !selectedWorker || !issueDate) {
        toast({ variant: 'destructive', title: 'Missing Information', description: 'Please fill out all required fields.' });
        return;
    }
    const certId = uuidv4();
    const certRef = doc(firestore, 'agencies', user.uid, 'certifications', certId);

    const newCertData: Certification = {
        id: certId,
        agencyId: user.uid,
        workerId: selectedWorker.id,
        name: newCertification.name,
        issuingOrganization: newCertification.issuingOrganization,
        issueDate: format(issueDate, 'yyyy-MM-dd'),
        expirationDate: expirationDate ? format(expirationDate, 'yyyy-MM-dd') : undefined,
    };

    try {
        await setDoc(certRef, newCertData);
        toast({ title: 'Certification Added', description: `Added '${newCertData.name}' for ${selectedWorker.firstName}.` });
        // Reset form
        setNewCertification({ name: '', issuingOrganization: '' });
        setIssueDate(undefined);
        setExpirationDate(undefined);

    } catch (error: any) {
        console.error("Error adding certification: ", error);
        toast({ variant: 'destructive', title: 'Error', description: error.message });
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
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="hourlyRate" className="text-right">
                    Hourly Rate
                </Label>
                <Input
                    id="hourlyRate"
                    type="number"
                    value={newWorker.hourlyRate}
                    onChange={(e) => setNewWorker({ ...newWorker, hourlyRate: parseFloat(e.target.value) })}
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
      
      <Dialog open={isCertDialogOpen} onOpenChange={setIsCertDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Certifications for {selectedWorker?.firstName} {selectedWorker?.lastName}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Existing Certifications</h3>
                {certifications && certifications.length > 0 ? (
                    <div className="space-y-3">
                        {certifications.map(cert => (
                            <div key={cert.id} className="p-3 rounded-lg border bg-secondary/50">
                                <p className="font-semibold flex items-center gap-2"><BadgeCheck className="text-primary h-4 w-4"/> {cert.name}</p>
                                <p className="text-sm text-muted-foreground">Issued by: {cert.issuingOrganization}</p>
                                <p className="text-sm text-muted-foreground">Issued on: {format(new Date(cert.issueDate), 'PPP')}</p>
                                {cert.expirationDate && <p className="text-sm text-muted-foreground">Expires on: {format(new Date(cert.expirationDate), 'PPP')}</p>}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">No certifications found for this worker.</p>
                )}
              </div>
              <div>
                <h3 className="font-semibold mb-4">Add New Certification</h3>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="certName">Certification Name</Label>
                        <Input id="certName" value={newCertification.name} onChange={e => setNewCertification({...newCertification, name: e.target.value})} />
                    </div>
                    <div>
                        <Label htmlFor="certOrg">Issuing Organization</Label>
                        <Input id="certOrg" value={newCertification.issuingOrganization} onChange={e => setNewCertification({...newCertification, issuingOrganization: e.target.value})} />
                    </div>
                    <div>
                        <Label>Issue Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !issueDate && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {issueDate ? format(issueDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={issueDate} onSelect={setIssueDate} initialFocus /></PopoverContent>
                        </Popover>
                    </div>
                     <div>
                        <Label>Expiration Date (Optional)</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !expirationDate && "text-muted-foreground")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {expirationDate ? format(expirationDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={expirationDate} onSelect={setExpirationDate} initialFocus /></PopoverContent>
                        </Popover>
                    </div>
                    <Button onClick={handleAddCertification}>Add Certification</Button>
                </div>
              </div>
          </div>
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
              <TableHead>Hourly Rate</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead>Average Rating</TableHead>
              <TableHead>Actions</TableHead>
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
                <TableCell>${worker.hourlyRate?.toFixed(2) ?? 'N/A'}</TableCell>
                <TableCell>
                    <div className="flex gap-1 flex-wrap">
                        {worker.skills?.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                    </div>
                </TableCell>
                <TableCell>{renderStars(workerRatings.get(worker.id))}</TableCell>
                <TableCell>
                    <Button variant="outline" size="sm" onClick={() => handleOpenCertDialog(worker)}>
                        <Award className="mr-2 h-4 w-4" />
                        View Certs
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
       {!isLoading && workers?.length === 0 && <div className="text-center text-muted-foreground mt-8">No workers found. Add a worker to get started.</div>}
    </div>
  );
}

    