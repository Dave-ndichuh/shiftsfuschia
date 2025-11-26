'use client';

import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, where } from 'firebase/firestore';
import { Task, Client } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle, Clock } from 'lucide-react';

export default function ScheduleOverviewPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const workerTasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collectionGroup(firestore, 'tasks'), where('workerId', '==', user.uid));
  }, [firestore, user]);

  const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(workerTasksQuery);

  const agencyIds = useMemo(() => {
    if (!tasks) return [];
    return [...new Set(tasks.map(t => t.agencyId))];
  }, [tasks]);

  const clientsQuery = useMemoFirebase(() => {
    if (!firestore || agencyIds.length === 0) return null;
    // This is a simplification. It only queries clients from the first agency.
    // A robust solution might need more complex querying if a worker can belong to multiple agencies.
    return collection(firestore, 'agencies', agencyIds[0], 'clients');
  }, [firestore, agencyIds]);

  const { data: clients, isLoading: clientsLoading } = useCollection<Client>(clientsQuery);

  const sortedTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [tasks]);
  
  const getStatusInfo = (status: Task['status']) => {
    switch (status) {
      case 'scheduled':
        return { icon: Calendar, color: 'text-blue-500', label: 'Scheduled' };
      case 'in progress':
        return { icon: Clock, color: 'text-amber-500', label: 'In Progress' };
      case 'completed':
        return { icon: CheckCircle, color: 'text-green-500', label: 'Completed' };
      default:
        return { icon: Calendar, color: 'text-muted-foreground', label: 'Unknown' };
    }
  };

  const isLoading = tasksLoading || (agencyIds.length > 0 && clientsLoading);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Schedule Overview</h2>
      <Card>
          <CardHeader>
              <CardTitle>My Shifts</CardTitle>
              <CardDescription>A list of your upcoming and past work shifts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {isLoading && <div className="text-center p-8">Loading your schedule...</div>}
             {!isLoading && sortedTasks.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                    <p>You have no assigned shifts.</p>
                    <p>Check the "Job Notifications" page for available work.</p>
                </div>
             )}
            {sortedTasks.map(task => {
                const client = clients?.find(c => c.id === task.clientId);
                const statusInfo = getStatusInfo(task.status);
                return (
                    <div key={task.id} className="p-4 rounded-lg border flex items-start gap-4">
                        <div className="flex-shrink-0">
                           <p className="text-lg font-semibold text-center">{format(new Date(task.startTime), 'd')}</p>
                           <p className="text-sm text-muted-foreground text-center -mt-1">{format(new Date(task.startTime), 'MMM')}</p>
                        </div>
                        <div className="flex-grow">
                            <div className="flex justify-between items-start">
                                <h3 className="font-semibold">{task.description}</h3>
                                <Badge variant={task.status === 'completed' ? 'default' : 'secondary'} className="capitalize">
                                    <statusInfo.icon className={`mr-1 h-3 w-3 ${statusInfo.color}`} />
                                    {statusInfo.label}
                                </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">Client: {client?.name || 'Loading...'}</p>
                            <p className="text-sm text-muted-foreground">Time: {format(new Date(task.startTime), 'p')} - {format(new Date(task.endTime), 'p')}</p>
                        </div>
                    </div>
                )
            })}
          </CardContent>
      </Card>
    </div>
  );
}
    