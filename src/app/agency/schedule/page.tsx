
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Client, Worker, Task } from '@/lib/types';
import { findBestWorkerForTask, WorkerMatch } from '@/ai/flows/match-worker-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { v4 as uuidv4 } from 'uuid';

export default function TaskSchedulingPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const [taskDescription, setTaskDescription] = useState('');
    const [requiredSkills, setRequiredSkills] = useState('');
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [isFinding, setIsFinding] = useState(false);
    const [matches, setMatches] = useState<WorkerMatch[]>([]);
    const [error, setError] = useState<string | null>(null);

    const clientsCollection = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'agencies', user.uid, 'clients');
    }, [firestore, user]);
    const { data: clients } = useCollection<Client>(clientsCollection);

    const workersCollection = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'agencies', user.uid, 'workers');
    }, [firestore, user]);
    const { data: workers } = useCollection<Worker>(workersCollection);

    const handleFindMatch = async () => {
        if (!selectedClientId || !taskDescription || !workers) {
            setError("Please select a client and provide a task description.");
            return;
        }
        setIsFinding(true);
        setError(null);
        setMatches([]);

        const task: Omit<Task, 'id' | 'agencyId' | 'workerId' | 'startTime' | 'endTime' | 'status'> = {
            clientId: selectedClientId,
            description: taskDescription,
            requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        };

        try {
            const results = await findBestWorkerForTask({ task, workers });
            setMatches(results);
        } catch (e: any) {
            console.error(e);
            setError(e.message || "An error occurred while finding matches.");
        } finally {
            setIsFinding(false);
        }
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase();
    }

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Create a New Task</CardTitle>
                    <CardDescription>Fill out the details below to find the best worker for the job.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="client">Client</Label>
                        <Select onValueChange={setSelectedClientId} value={selectedClientId}>
                            <SelectTrigger id="client">
                                <SelectValue placeholder="Select a client" />
                            </SelectTrigger>
                            <SelectContent>
                                {clients?.map(client => (
                                    <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Task Description</Label>
                        <Textarea
                            id="description"
                            placeholder="e.g., 'Need a certified nurse for a 12-hour night shift.'"
                            value={taskDescription}
                            onChange={(e) => setTaskDescription(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="skills">Required Skills</Label>
                        <Input
                            id="skills"
                            placeholder="e.g., nursing, first-aid, cpr (comma-separated)"
                            value={requiredSkills}
                            onChange={(e) => setRequiredSkills(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleFindMatch} disabled={isFinding}>
                        {isFinding ? 'Finding Match...' : 'Find Best Match'}
                    </Button>
                </CardContent>
            </Card>
            <div className="space-y-4">
                 <Alert>
                    <Lightbulb className="h-4 w-4" />
                    <AlertTitle>AI Matching Engine</AlertTitle>
                    <AlertDescription>
                        Our AI analyzes worker skills, experience, and other attributes against the task requirements to provide you with the best possible matches, saving you time and effort.
                    </AlertDescription>
                </Alert>

                {error && <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>}

                {isFinding && <Card><CardContent className="p-6 text-center">Finding best workers...</CardContent></Card>}

                {matches.length > 0 && (
                     <Card>
                        <CardHeader>
                            <CardTitle>Recommended Workers</CardTitle>
                            <CardDescription>Top matches for the task, ranked by our AI.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             {matches.map(match => (
                                <div key={match.worker.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                    <div className="flex items-center gap-4">
                                        <Avatar>
                                            <AvatarFallback>{getInitials(match.worker.firstName, match.worker.lastName)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{match.worker.firstName} {match.worker.lastName}</p>
                                            <p className="text-sm text-muted-foreground">{match.reason}</p>
                                            <div className="flex gap-1 mt-1">
                                                {match.worker.skills?.map(skill => (
                                                    <Badge key={skill} variant="secondary">{skill}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-lg text-primary">{Math.round(match.score * 100)}%</div>
                                        <div className="text-xs text-muted-foreground">Match Score</div>
                                        <Button size="sm" className="mt-2">
                                            <UserCheck className="mr-2 h-4 w-4" /> Assign
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                 {!isFinding && matches.length === 0 && !error && (
                    <Card className="flex items-center justify-center h-64">
                        <CardContent className="text-center text-muted-foreground">
                            <p>Your matched workers will appear here.</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
