'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { Task, Worker, Feedback } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Star } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function QualityControlPage() {
    const firestore = useFirestore();
    const { user } = useUser(); // This is the client user
    const { toast } = useToast();

    // We assume the client's auth UID is their client ID.
    // And we need the agencyId. We can get this from one of the tasks.
    const [agencyId, setAgencyId] = useState<string | null>(null);

    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // This is a bit tricky. A client belongs to an agency, but we don't have the agencyId directly on the client user.
    // We can fetch all tasks where the clientId matches the current user's ID to indirectly get tasks and agencyId.
    const tasksQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, `agencies/${agencyId}/tasks`), where('clientId', '==', user.uid));
    }, [firestore, user, agencyId]);
    
    // To get the agency ID, we have to do a root-level collection group query.
    // This is inefficient but necessary with the current data model.
    const allTasksForClientQuery = useMemoFirebase(() => {
        if(!firestore || !user) return null;
        // This query is expensive. A better data model would put the agencyId on the client user's custom claims.
        return query(collectionGroup(firestore, 'tasks'), where('clientId', '==', user.uid));
    }, [firestore, user]);

    const { data: allTasks, isLoading: isAllTasksLoading } = useCollection<Task>(allTasksForClientQuery);

    useEffect(() => {
        if(allTasks && allTasks.length > 0 && !agencyId) {
            setAgencyId(allTasks[0].agencyId);
        }
    }, [allTasks, agencyId]);


    const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);
    
    // We need all workers from the agency to show who performed the task
    const workersCollection = useMemoFirebase(() => {
        if (!firestore || !agencyId) return null;
        return collection(firestore, `agencies/${agencyId}/workers`);
    }, [firestore, agencyId]);
    const { data: workers, isLoading: workersLoading } = useCollection<Worker>(workersCollection);

    const getWorkerForTask = (workerId: string) => {
        return workers?.find(w => w.id === workerId);
    };

    const handleSubmit = async () => {
        const selectedTask = tasks?.find(t => t.id === selectedTaskId);
        if (!firestore || !user || !agencyId || !selectedTask || rating === 0) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Please select a task and provide a rating.',
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const feedbackId = uuidv4();
            const feedbackRef = doc(firestore, `agencies/${agencyId}/feedback`, feedbackId);

            const newFeedback: Omit<Feedback, 'createdAt'> = {
                id: feedbackId,
                agencyId: agencyId,
                clientId: user.uid,
                workerId: selectedTask.workerId,
                taskId: selectedTask.id,
                rating,
                review,
            };

            await setDoc(feedbackRef, {
                ...newFeedback,
                createdAt: serverTimestamp(),
            });

            toast({
                title: 'Feedback Submitted',
                description: 'Thank you for helping us improve our service!',
            });

            // Reset form
            setSelectedTaskId('');
            setRating(0);
            setReview('');
        } catch (error: any) {
            console.error("Error submitting feedback:", error);
            toast({
                variant: 'destructive',
                title: 'Submission Failed',
                description: error.message || 'An unexpected error occurred.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    // Need to use collectionGroup to query tasks across all agencies for the current client
    const { collectionGroup } = require("firebase/firestore");

    const isLoading = isAllTasksLoading || tasksLoading || workersLoading;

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
                                {tasks?.filter(t => t.status === 'completed').map(task => {
                                    const worker = getWorkerForTask(task.workerId);
                                    return (
                                        <SelectItem key={task.id} value={task.id}>
                                            {task.description} (Worker: {worker ? `${worker.firstName} ${worker.lastName}` : 'N/A'})
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>
                         {!isLoading && tasks?.filter(t => t.status === 'completed').length === 0 && (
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
                <CardContent>
                    {/* Placeholder for displaying submitted feedback */}
                    <div className="text-center text-muted-foreground py-8">
                        <p>Your submitted feedback will appear here.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
    