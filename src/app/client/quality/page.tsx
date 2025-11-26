'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, query, where, collectionGroup } from 'firebase/firestore';
import { Task, Worker, Feedback, Client } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Star, MessageSquare } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { format, formatDistanceToNow } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function QualityControlPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // We need to find the client record that corresponds to the logged-in user's email.
    // This is because the client's auth UID is not the same as their Firestore document ID on creation.
    const clientRecordQuery = useMemoFirebase(() => {
        if (!firestore || !user?.email) return null;
        return query(collectionGroup(firestore, 'clients'), where('contactEmail', '==', user.email), where('agencyId', '!=', ''));
    }, [firestore, user?.email]);

    const { data: clientRecords, isLoading: clientRecordsLoading } = useCollection<Client>(clientRecordQuery);
    
    const client = useMemo(() => clientRecords?.[0], [clientRecords]);
    const agencyId = useMemo(() => client?.agencyId, [client]);

    const tasksQuery = useMemoFirebase(() => {
        if (!firestore || !client?.id || !agencyId) return null;
        return query(collection(firestore, `agencies/${agencyId}/tasks`), where('clientId', '==', client.id));
    }, [firestore, client, agencyId]);
    
    const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);
    
    const workersCollection = useMemoFirebase(() => {
        if (!firestore || !agencyId) return null;
        return collection(firestore, `agencies/${agencyId}/workers`);
    }, [firestore, agencyId]);
    const { data: workers, isLoading: workersLoading } = useCollection<Worker>(workersCollection);

    const feedbackQuery = useMemoFirebase(() => {
        if(!firestore || !client?.id || !agencyId) return null;
        return query(collection(firestore, `agencies/${agencyId}/feedback`), where('clientId', '==', client.id));
    }, [firestore, client, agencyId]);

    const { data: feedback, isLoading: feedbackLoading } = useCollection<Feedback>(feedbackQuery);

    const getWorkerForTask = (workerId: string) => {
        return workers?.find(w => w.id === workerId);
    };

    const handleSubmit = async () => {
        const selectedTask = tasks?.find(t => t.id === selectedTaskId);
        if (!firestore || !user || !agencyId || !client || !selectedTask || rating === 0) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Please select a task and provide a rating.',
            });
            return;
        }

        setIsSubmitting(true);
        const feedbackId = uuidv4();
        const feedbackRef = doc(firestore, `agencies/${agencyId}/feedback`, feedbackId);

        const newFeedback: Feedback = {
            id: feedbackId,
            agencyId: agencyId,
            clientId: client.id,
            workerId: selectedTask.workerId,
            taskId: selectedTask.id,
            rating,
            review,
            createdAt: new Date().toISOString(),
        };

        setDoc(feedbackRef, newFeedback).then(() => {
            toast({
                title: 'Feedback Submitted',
                description: 'Thank you for helping us improve our service!',
            });
            // Reset form
            setSelectedTaskId('');
            setRating(0);
            setReview('');
        }).catch((error: any) => {
            console.error("Error submitting feedback:", error);
            errorEmitter.emit(
                'permission-error',
                new FirestorePermissionError({
                    path: feedbackRef.path,
                    operation: 'create',
                    requestResourceData: newFeedback
                })
            );
        }).finally(() => {
            setIsSubmitting(false);
        });
    };
    
    const isLoading = tasksLoading || workersLoading || clientRecordsLoading || feedbackLoading;
    const completedTasks = useMemo(() => {
        if (!tasks || !feedback) return [];
        const feedbackTaskIds = new Set(feedback.map(f => f.taskId));
        return tasks.filter(t => t.status === 'completed' && !feedbackTaskIds.has(t.id));
    }, [tasks, feedback]);


    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Provide Feedback</CardTitle>
                    <CardDescription>Rate the quality of service for a completed task.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="task">Select a Task</Label>
                        <Select onValueChange={setSelectedTaskId} value={selectedTaskId} disabled={isLoading}>
                            <SelectTrigger id="task">
                                <SelectValue placeholder={isLoading ? "Loading tasks..." : "Select a completed task"} />
                            </SelectTrigger>
                            <SelectContent>
                                {completedTasks.map(task => {
                                    const worker = getWorkerForTask(task.workerId);
                                    return (
                                        <SelectItem key={task.id} value={task.id}>
                                            {task.description} (Worker: {worker ? `${worker.firstName} ${worker.lastName}` : 'N/A'})
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>
                         {!isLoading && completedTasks.length === 0 && (
                            <p className="text-sm text-muted-foreground mt-2">No completed tasks available for feedback.</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>Rating</Label>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`h-8 w-8 cursor-pointer transition-colors ${
                                        rating >= star ? 'text-primary fill-primary' : 'text-muted-foreground/50'
                                    }`}
                                    onClick={() => setRating(star)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="review">Review (Optional)</Label>
                        <Textarea
                            id="review"
                            placeholder="Share your experience..."
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            disabled={!selectedTaskId}
                        />
                    </div>

                    <Button onClick={handleSubmit} disabled={isSubmitting || !selectedTaskId || rating === 0}>
                        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Feedback</CardTitle>
                    <CardDescription>Your latest submitted reviews.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoading && <p>Loading feedback...</p>}
                    {!isLoading && feedback?.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                            <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/30" />
                            <p className="mt-4">Your submitted feedback will appear here.</p>
                        </div>
                    )}
                    {feedback?.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(fb => {
                        const task = tasks?.find(t => t.id === fb.taskId);
                        const worker = workers?.find(w => w.id === fb.workerId);
                        return (
                            <div key={fb.id} className="p-4 border rounded-lg bg-muted/50">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-semibold text-sm">{task?.description || 'Task'}</p>
                                    <div className="flex items-center gap-1">
                                        <span className="font-bold">{fb.rating}</span>
                                        <Star className="h-4 w-4 text-primary fill-primary" />
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground italic">"{fb.review}"</p>
                                <p className="text-xs text-muted-foreground mt-2">
                                    For worker {worker ? `${worker.firstName} ${worker.lastName}` : 'N/A'} - {formatDistanceToNow(new Date(fb.createdAt), { addSuffix: true })}
                                </p>
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
        </div>
    );
}
