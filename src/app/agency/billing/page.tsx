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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { Client, Timesheet, Worker, Invoice, Task } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { format, add } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

export default function BillingPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedTimesheetIds, setSelectedTimesheetIds] = useState<string[]>([]);
  
  const clientsCollection = useMemoFirebase(() => 
    user ? collection(firestore, 'agencies', user.uid, 'clients') : null
  , [firestore, user]);
  const { data: clients } = useCollection<Client>(clientsCollection);

  const timesheetsCollection = useMemoFirebase(() => 
    user ? collection(firestore, 'agencies', user.uid, 'timesheets') : null
  , [firestore, user]);
  const { data: allTimesheets } = useCollection<Timesheet>(timesheetsCollection);

  const workersCollection = useMemoFirebase(() => 
    user ? collection(firestore, 'agencies', user.uid, 'workers') : null
  , [firestore, user]);
  const { data: workers } = useCollection<Worker>(workersCollection);

  const tasksCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'tasks') : null
  , [firestore, user]);
  const { data: tasks } = useCollection<Task>(tasksCollection);

  const invoicesCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'invoices') : null
  , [firestore, user]);
  const { data: invoices } = useCollection<Invoice>(invoicesCollection);


  const uninvoicedTimesheets = useMemo(() => {
    if (!allTimesheets || !selectedClientId || !tasks) return [];
    
    // Get all task IDs for the selected client
    const clientTaskIds = tasks.filter(t => t.clientId === selectedClientId).map(t => t.id);

    return allTimesheets.filter(ts => 
      clientTaskIds.includes(ts.taskId) && !ts.invoiced
    );
  }, [allTimesheets, selectedClientId, tasks]);

  const handleGenerateInvoice = async () => {
    if (!firestore || !user || !selectedClientId || selectedTimesheetIds.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a client and at least one timesheet.',
      });
      return;
    }

    const batch = writeBatch(firestore);
    let totalAmount = 0;

    const timesheetsToInvoice = allTimesheets.filter(ts => selectedTimesheetIds.includes(ts.id));
    
    for (const ts of timesheetsToInvoice) {
      const worker = workers?.find(w => w.id === ts.workerId);
      if (worker && worker.hourlyRate) {
        totalAmount += ts.hoursWorked * worker.hourlyRate;
      }
      
      const tsRef = doc(firestore, 'agencies', user.uid, 'timesheets', ts.id);
      batch.update(tsRef, { invoiced: true });
    }

    const invoiceId = uuidv4();
    const invoiceRef = doc(firestore, 'agencies', user.uid, 'invoices', invoiceId);
    
    const issueDate = new Date();
    const dueDate = add(issueDate, { days: 30 });

    const newInvoice: Invoice = {
      id: invoiceId,
      agencyId: user.uid,
      clientId: selectedClientId,
      timesheetIds: selectedTimesheetIds,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      status: 'Draft',
      issueDate: format(issueDate, 'yyyy-MM-dd'),
      dueDate: format(dueDate, 'yyyy-MM-dd'),
    };
    batch.set(invoiceRef, newInvoice);

    try {
      await batch.commit();
      toast({
        title: 'Invoice Generated',
        description: `Draft invoice #${invoiceId.substring(0,6)} created for ${clients.find(c => c.id === selectedClientId)?.name}.`,
      });
      setSelectedTimesheetIds([]);
    } catch (error: any) {
      console.error('Error generating invoice:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Failed to generate invoice: ${error.message}`,
      });
    }
  };

  const getWorkerName = (workerId: string) => {
    const worker = workers?.find(w => w.id === workerId);
    return worker ? `${worker.firstName} ${worker.lastName}` : 'Unknown Worker';
  };

  const selectedTotal = useMemo(() => {
    let total = 0;
    const selected = uninvoicedTimesheets.filter(ts => selectedTimesheetIds.includes(ts.id));
    for (const ts of selected) {
        const worker = workers?.find(w => w.id === ts.workerId);
        if(worker?.hourlyRate) {
            total += ts.hoursWorked * worker.hourlyRate;
        }
    }
    return total;
  }, [selectedTimesheetIds, uninvoicedTimesheets, workers]);

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Generate Invoice</CardTitle>
            <CardDescription>Select a client to view uninvoiced timesheets and generate a new invoice.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <Select onValueChange={(value) => {setSelectedClientId(value); setSelectedTimesheetIds([]);}} >
              <SelectTrigger>
                <SelectValue placeholder="Select a client..." />
              </SelectTrigger>
              <SelectContent>
                {clients?.map(client => (
                  <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedClientId && (
              <Card>
                <CardHeader>
                  <CardTitle>Uninvoiced Timesheets</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">
                           <Checkbox
                                checked={selectedTimesheetIds.length > 0 && selectedTimesheetIds.length === uninvoicedTimesheets.length}
                                onCheckedChange={(checked) => {
                                    if (checked) {
                                        setSelectedTimesheetIds(uninvoicedTimesheets.map(ts => ts.id));
                                    } else {
                                        setSelectedTimesheetIds([]);
                                    }
                                }}
                            />
                        </TableHead>
                        <TableHead>Worker</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Hours</TableHead>
                         <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uninvoicedTimesheets.length > 0 ? uninvoicedTimesheets.map(ts => {
                         const worker = workers?.find(w => w.id === ts.workerId);
                         const amount = worker?.hourlyRate ? ts.hoursWorked * worker.hourlyRate : 0;
                         return (
                            <TableRow key={ts.id}>
                                <TableCell>
                                    <Checkbox
                                        checked={selectedTimesheetIds.includes(ts.id)}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedTimesheetIds([...selectedTimesheetIds, ts.id]);
                                            } else {
                                                setSelectedTimesheetIds(selectedTimesheetIds.filter(id => id !== ts.id));
                                            }
                                        }}
                                    />
                                </TableCell>
                                <TableCell>{getWorkerName(ts.workerId)}</TableCell>
                                <TableCell>{format(new Date(ts.endTime), 'PPP')}</TableCell>
                                <TableCell className="text-right">{ts.hoursWorked.toFixed(2)}</TableCell>
                                 <TableCell className="text-right">${amount.toFixed(2)}</TableCell>
                            </TableRow>
                         )
                      }) : (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">No uninvoiced timesheets for this client.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
                 {selectedTimesheetIds.length > 0 && (
                    <CardFooter className="flex justify-between items-center">
                        <div className="text-lg font-semibold">
                            Total: ${selectedTotal.toFixed(2)}
                        </div>
                        <Button onClick={handleGenerateInvoice}>
                            Generate Invoice
                        </Button>
                    </CardFooter>
                 )}
              </Card>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>A list of recently generated invoices.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {invoices && invoices.length > 0 ? invoices.sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()).map(invoice => (
                 <div key={invoice.id} className="flex justify-between items-center p-3 rounded-lg border">
                    <div>
                        <p className="font-semibold text-sm">#{invoice.id.substring(0, 6)} - {clients.find(c => c.id === invoice.clientId)?.name}</p>
                        <p className="text-xs text-muted-foreground">Due: {format(new Date(invoice.dueDate), 'PPP')}</p>
                    </div>
                     <div className="text-right">
                        <p className="font-semibold">${invoice.totalAmount.toFixed(2)}</p>
                        <Badge variant={invoice.status === 'Paid' ? 'default' : invoice.status === 'Sent' ? 'secondary' : 'outline'}>{invoice.status}</Badge>
                     </div>
                 </div>
            )) : (
                <div className="text-center text-sm text-muted-foreground py-4">No invoices generated yet.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
