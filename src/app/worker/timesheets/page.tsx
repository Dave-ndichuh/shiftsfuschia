'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Task, Timesheet, Client } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Clock, CheckCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

type ActiveShift = {
    taskId: string;
    startTime: Date;
    taskDescription: string;
};

export default function TimeTrackingPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    const [activeShift, setActiveShift] = useState<ActiveShift | null>(null);

    // This is complex. A worker is part of an agency. We need the agencyId.
    // Let's assume we can get it from the user's custom claims in the future.
    // For now, we need to do a collectionGroup query to find a task assigned to this worker to get the agencyId.
    const [agencyId, setAgencyId] = useState<string | null>(null);

    const workerTasksQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        // This is inefficient. We're querying all tasks across all agencies.
        // A better data model would include the agencyId in the worker's user claims.
        return query(collectionGroup(firestore, 'tasks'), where('workerId', '==', user.uid));
    }, [firestore, user]);

    const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(workerTasksQuery);
    
    // Find the agency ID from the first task found
    useMemo(() => {
        if (tasks && tasks.length > 0 && !agencyId) {
            setAgencyId(tasks[0].agencyId);
        }
    }, [tasks, agencyId]);
    
    const clientsCollection = useMemoFirebase(() => {
        if (!firestore || !agencyId) return null;
        return collection(firestore, 'agencies', agencyId, 'clients');
    }, [firestore, agencyId]);
    
    const { data: clients, isLoading: clientsLoading } = useCollection<Client>(clientsCollection);

    const workerTimesheetsQuery = useMemoFirebase(() => {
        if (!firestore || !agencyId || !user) return null;
        return query(collection(firestore, 'agencies', agencyId, 'timesheets'), where('workerId', '==', user.uid));
    }, [firestore, agencyId, user]);

    const { data: timesheets, isLoading: timesheetsLoading } = useCollection<Timesheet>(workerTimesheetsQuery);

    const handleClockIn = (task: Task) => {
        if (activeShift) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You are already clocked in for another task.',
            });
            return;
        }
        setActiveShift({
            taskId: task.id,
            startTime: new Date(),
            taskDescription: task.description,
        });
        toast({
            title: 'Clocked In',
            description: `Started shift for: ${task.description}`,
        });
    };

    const handleClockOut = async () => {
        if (!activeShift || !firestore || !user || !agencyId) return;

        const endTime = new Date();
        const startTime = activeShift.startTime;
        const hoursWorked = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);

        const timesheetId = uuidv4();
        const timesheetRef = doc(firestore, 'agencies', agencyId, 'timesheets', timesheetId);

        const newTimesheet: Omit<Timesheet, 'id'> = {
            agencyId,
            workerId: user.uid,
            taskId: activeShift.taskId,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            hoursWorked: parseFloat(hoursWorked.toFixed(2)),
            approved: false, // Default to not approved
        };

        try {
            await setDoc(timesheetRef, { ...newTimesheet, id: timesheetId });

            // Also update the task status to 'completed'
            const taskRef = doc(firestore, 'agencies', agencyId, 'tasks', activeShift.taskId);
            await setDoc(taskRef, { status: 'completed' }, { merge: true });

            toast({
                title: 'Clocked Out',
                description: `Shift ended. Total hours: ${hoursWorked.toFixed(2)}`,
            });
            setActiveShift(null);
        } catch (error: any) {
            console.error('Error creating timesheet:', error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.message,
            });
        }
    };
    
    const { collectionGroup } = require("firebase/firestore"); // must be in the component
    
    const isLoading = tasksLoading || clientsLoading || timesheetsLoading;

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <div>
                <Card>
                    <CardHeader>
                        <CardTitle>Active Shift</CardTitle>
                        <CardDescription>Clock in to start your shift and clock out when you're done.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {activeShift ? (
                            <div className="p-4 rounded-lg bg-primary/10 flex flex-col items-center gap-4">
                                <p className="text-center">
                                    Currently clocked in for: <br />
                                    <span className="font-semibold">{activeShift.taskDescription}</span>
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Started at: {format(activeShift.startTime, 'PPP p')}
                                </p>
                                <Button onClick={handleClockOut} variant="destructive">
                                    <Clock className="mr-2 h-4 w-4" /> Clock Out
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center text-muted-foreground p-4">
                                You are not currently clocked in.
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Available Tasks</CardTitle>
                        <CardDescription>These are your assigned tasks. Clock in to start tracking time.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading && <p>Loading tasks...</p>}
                        {tasks?.filter(task => task.status === 'scheduled').map(task => (
                             <div key={task.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                 <div>
                                     <p className="font-semibold">{task.description}</p>
                                     <p className="text-sm text-muted-foreground">Client: {clients?.find(c => c.id === task.clientId)?.name || 'N/A'}</p>
                                      <p className="text-sm text-muted-foreground">Scheduled: {format(new Date(task.startTime), 'PPP p')}</p>
                                 </div>
                                 <Button size="sm" onClick={() => handleClockIn(task)} disabled={!!activeShift}>
                                     <Clock className="mr-2 h-4 w-4" /> Clock In
                                 </Button>
                             </div>
                        ))}
                         {!isLoading && tasks?.filter(task => task.status === 'scheduled').length === 0 && (
                            <p className="text-sm text-muted-foreground text-center">No scheduled tasks available.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
            <div>
                 <Card>
                    <CardHeader>
                        <CardTitle>My Timesheets</CardTitle>
                        <CardDescription>A record of your completed shifts and hours worked.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {timesheetsLoading && <p>Loading timesheets...</p>}
                        {timesheets?.sort((a,b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime()).map(ts => (
                            <div key={ts.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                <div>
                                     <p className="font-semibold">{tasks?.find(t => t.id === ts.taskId)?.description || 'Task not found'}</p>
                                     <p className="text-sm text-muted-foreground">
                                        {format(new Date(ts.startTime), 'PPP, p')} - {format(new Date(ts.endTime), 'p')}
                                     </p>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold">{ts.hoursWorked.toFixed(2)} hrs</div>
                                    <div className={`text-xs font-semibold flex items-center gap-1 ${ts.approved ? 'text-green-500' : 'text-amber-500'}`}>
                                        {ts.approved ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3"/>}
                                        {ts.approved ? 'Approved' : 'Pending'}
                                    </div>
                                </div>
                            </div>
                        ))}
                         {!isLoading && timesheets?.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center">No timesheets submitted yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}