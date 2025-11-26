
'use client';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { Client, Worker, Task, Equipment, WorkerMatch } from '@/lib/types';
import { findBestWorkerForTask } from '@/ai/flows/match-worker-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, UserCheck, X, Sparkles, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { v4 as uuidv4 } from 'uuid';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function TaskSchedulingPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();
    const [taskDescription, setTaskDescription] = useState('');
    const [requiredSkills, setRequiredSkills] = useState('');
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>([]);
    const [isFinding, setIsFinding] = useState(false);
    const [match, setMatch] = useState<WorkerMatch | null>(null);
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
    
    const equipmentCollection = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'agencies', user.uid, 'equipment');
    }, [firestore, user]);
    const { data: allEquipment } = useCollection<Equipment>(equipmentCollection);

    const availableEquipment = useMemo(() => {
        return allEquipment?.filter(e => e.status === 'Available') || [];
    }, [allEquipment]);

    const handleFindMatch = async () => {
        if (!selectedClientId || !taskDescription || !workers) {
            setError("Please select a client and provide a task description.");
            return;
        }
        setIsFinding(true);
        setError(null);
        setMatch(null);

        const taskForAI = {
            clientId: selectedClientId,
            description: taskDescription,
            requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        };

        try {
            const result = await findBestWorkerForTask({ task: taskForAI, workers });
            if (result) {
                setMatch(result);
            } else {
                setError("Our AI Agent couldn't find a suitable match. You may need to adjust the task requirements or add more workers with the required skills.");
            }
        } catch (e: any) {
            console.error(e);
            setError(e.message || "An error occurred while finding a match.");
        } finally {
            setIsFinding(false);
        }
    };
    
    const handleAssignWorker = async (worker: Worker) => {
        if (!firestore || !user) return;
        
        const batch = writeBatch(firestore);
        const taskId = uuidv4();
        const taskRef = doc(firestore, 'agencies', user.uid, 'tasks', taskId);

        const newTaskData: Task = {
            id: taskId,
            agencyId: user.uid,
            clientId: selectedClientId,
            workerId: worker.id,
            description: taskDescription,
            requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
            equipmentIds: selectedEquipmentIds,
            status: 'scheduled',
            startTime: new Date().toISOString(), // Placeholder
            endTime: new Date().toISOString(),   // Placeholder
        };
        batch.set(taskRef, newTaskData);

        // Update equipment status to 'In Use'
        selectedEquipmentIds.forEach(eqId => {
            const eqRef = doc(firestore, 'agencies', user.uid, 'equipment', eqId);
            batch.update(eqRef, { status: 'In Use' });
        });

        batch.commit()
            .then(() => {
                toast({
                    title: 'Task Assigned',
                    description: `${worker.firstName} ${worker.lastName} has been assigned to the task.`
                });
                // Reset form
                setTaskDescription('');
                setRequiredSkills('');
                setSelectedClientId('');
                setSelectedEquipmentIds([]);
                setMatch(null);
                setError(null);
            })
            .catch((e: any) => {
                console.error("Error assigning task:", e);
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: `agencies/${user.uid}/tasks`, // A representative path
                    operation: 'write',
                    requestResourceData: { task: newTaskData, equipmentUpdate: selectedEquipmentIds }
                }));
            });
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase();
    }

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Create a New Task</CardTitle>
                    <CardDescription>Fill out the details below and our AI Agent will find the best worker for the job.</CardDescription>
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
                    <div className="space-y-2">
                        <Label>Assign Equipment</Label>
                         <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" className="w-full justify-between">
                                    {selectedEquipmentIds.length > 0 ? `${selectedEquipmentIds.length} item(s) selected` : "Select equipment..."}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Search equipment..." />
                                    <CommandEmpty>No equipment found.</CommandEmpty>
                                    <CommandGroup>
                                        {availableEquipment.map(item => (
                                            <CommandItem
                                                key={item.id}
                                                value={item.name}
                                                onSelect={() => {
                                                    setSelectedEquipmentIds(prev => 
                                                        prev.includes(item.id) 
                                                        ? prev.filter(id => id !== item.id) 
                                                        : [...prev, item.id]
                                                    )
                                                }}
                                            >
                                                <Check className={cn("mr-2 h-4 w-4", selectedEquipmentIds.includes(item.id) ? "opacity-100" : "opacity-0")} />
                                                {item.name}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {selectedEquipmentIds.map(id => {
                                const equipment = allEquipment?.find(e => e.id === id);
                                return (
                                    <Badge key={id} variant="secondary">
                                        {equipment?.name}
                                        <button onClick={() => setSelectedEquipmentIds(prev => prev.filter(eqId => eqId !== id))} className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                            <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                        </button>
                                    </Badge>
                                );
                            })}
                        </div>
                    </div>
                    <Button onClick={handleFindMatch} disabled={isFinding}>
                        {isFinding ? 'Agent is working...' : 'Ask AI Agent to Find Match'} <Wand2 className="ml-2 h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>
            <div className="space-y-4">
                 <Alert>
                    <Sparkles className="h-4 w-4" />
                    <AlertTitle>AI Scheduling Agent</AlertTitle>
                    <AlertDescription>
                        Our AI Agent analyzes worker skills, experience, and other attributes to recommend the single best candidate for the job, saving you time and effort.
                    </AlertDescription>
                </Alert>

                {error && <Alert variant="destructive">
                    <AlertTitle>Agent Alert</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>}

                {isFinding && <Card className="flex items-center justify-center h-64"><CardContent className="text-center text-muted-foreground p-6">AI Agent is analyzing candidates...</CardContent></Card>}

                {match && (
                     <Card>
                        <CardHeader>
                            <CardTitle>AI Agent Suggestion</CardTitle>
                            <CardDescription>The AI has selected the best candidate for this task.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border border-primary/20">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12">
                                        <AvatarFallback>{getInitials(match.worker.firstName, match.worker.lastName)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-lg">{match.worker.firstName} {match.worker.lastName}</p>
                                        <p className="text-sm text-muted-foreground">{match.reason}</p>
                                        <div className="flex gap-1 mt-2">
                                            {match.worker.skills?.map(skill => (
                                                <Badge key={skill} variant="secondary">{skill}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-2xl text-primary">{Math.round(match.score * 100)}%</div>
                                    <div className="text-xs text-muted-foreground">Match Score</div>
                                </div>
                            </div>
                            <Button size="lg" className="w-full" onClick={() => handleAssignWorker(match.worker)}>
                                <UserCheck className="mr-2 h-4 w-4" /> Assign {match.worker.firstName} to Task
                            </Button>
                        </CardContent>
                    </Card>
                )}

                 {!isFinding && !match && !error && (
                    <Card className="flex items-center justify-center h-64 border-dashed">
                        <CardContent className="text-center text-muted-foreground p-6">
                            <Wand2 className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                            <p className="font-semibold">Your AI Agent is standing by.</p>
                            <p className="text-sm">Fill out the task details to get a recommendation.</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
