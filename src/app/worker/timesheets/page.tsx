'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, setDoc, updateDoc, collectionGroup } from 'firebase/firestore';
import { Task, Timesheet, Client } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Clock, CheckCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { format, formatDistanceToNow } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
    const [agencyId, setAgencyId] = useState<string | null>(null);
    const [elapsedTime, setElapsedTime] = useState('');

    const workerAllTasksQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collectionGroup(firestore, 'tasks'), where('workerId', '==', user.uid));
    }, [firestore, user]);

    const { data: allTasks, isLoading: tasksLoading } = useCollection<Task>(workerAllTasksQuery);

    useEffect(() => {
        if (allTasks && allTasks.length > 0 && !agencyId) {
            setAgencyId(allTasks[0].agencyId);
        }
    }, [allTasks, agencyId]);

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

    useEffect(() => {
        if (activeShift) {
            const timer = setInterval(() => {
                setElapsedTime(formatDistanceToNow(activeShift.startTime, { addSuffix: false }));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [activeShift]);

    const handleClockIn = (task: Task) => {
        if (activeShift) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You are already clocked in for another task.',
            });
            return;
        }
        const shiftData = {
            taskId: task.id,
            startTime: new Date(),
            taskDescription: task.description,
        };
        setActiveShift(shiftData);
        localStorage.setItem('activeShift', JSON.stringify({ ...shiftData, startTime: shiftData.startTime.toISOString() }));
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

        const newTimesheet: Timesheet = {
            id: timesheetId,
            agencyId,
            workerId: user.uid,
            taskId: activeShift.taskId,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            hoursWorked: parseFloat(hoursWorked.toFixed(2)),
            approved: false,
            invoiced: false,
        };

        const taskRef = doc(firestore, 'agencies', agencyId, 'tasks', activeShift.taskId);
        
        try {
            await Promise.all([
                setDoc(timesheetRef, newTimesheet),
                updateDoc(taskRef, { status: 'completed' })
            ]);

            toast({
                title: 'Clocked Out',
                description: `Shift ended. Total hours: ${hoursWorked.toFixed(2)}`,
            });
            setActiveShift(null);
            localStorage.removeItem('activeShift');
        } catch (error: any) {
            console.error('Error creating timesheet:', error);
            errorEmitter.emit(
                'permission-error',
                new FirestorePermissionError({
                    path: `agencies/${agencyId}/timesheets`,
                    operation: 'write',
                    requestResourceData: { timesheet: newTimesheet, taskUpdate: { status: 'completed' } }
                })
            );
        }
    };
    
    useEffect(() => {
        const savedShift = localStorage.getItem('activeShift');
        if (savedShift) {
            const parsed = JSON.parse(savedShift);
            setActiveShift({
                ...parsed,
                startTime: new Date(parsed.startTime)
            });
        }
    }, []);
    
    const isLoading = tasksLoading || clientsLoading || timesheetsLoading;
    const scheduledTasks = useMemo(() => allTasks?.filter(task => task.status === 'scheduled'), [allTasks]);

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
                                    Started: {format(activeShift.startTime, 'PPP p')}
                                </p>
                                 <p className="text-lg font-mono font-semibold p-2 bg-primary/20 rounded-md">{elapsedTime}</p>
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
                        {scheduledTasks?.map(task => (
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
                         {!isLoading && scheduledTasks?.length === 0 && (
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
                        {timesheets?.sort((a,b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime()).map(ts => {
                            const relatedTask = allTasks?.find(t => t.id === ts.taskId);
                            return (
                                <div key={ts.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                    <div>
                                         <p className="font-semibold">{relatedTask?.description || 'Task not found'}</p>
                                         <p className="text-sm text-muted-foreground">
                                            {format(new Date(ts.startTime), 'PPP, p')} - {format(new Date(ts.endTime), 'p')}
                                         </p>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold">{ts.hoursWorked.toFixed(2)} hrs</div>
                                        <div className={`text-xs font-semibold flex items-center justify-end gap-1 ${ts.approved ? 'text-green-500' : 'text-amber-500'}`}>
                                            {ts.approved ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3"/>}
                                            {ts.approved ? 'Approved' : 'Pending'}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                         {!isLoading && timesheets?.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center">No timesheets submitted yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
    