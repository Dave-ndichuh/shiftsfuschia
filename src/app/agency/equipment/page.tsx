'use client';

import { useState } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, setDoc, doc } from 'firebase/firestore';
import { Equipment } from '@/lib/types';
import { PlusCircle, Wrench } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function EquipmentManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddEquipmentDialogOpen, setIsAddEquipmentDialogOpen] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: '',
    category: '',
    serialNumber: '',
    status: 'Available' as Equipment['status'],
  });
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>();
  const [lastMaintenance, setLastMaintenance] = useState<Date | undefined>();
  const [nextMaintenance, setNextMaintenance] = useState<Date | undefined>();
  
  const { toast } = useToast();

  const equipmentCollection = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'agencies', user.uid, 'equipment');
  }, [firestore, user]);

  const {
    data: equipment,
    isLoading,
    error,
  } = useCollection<Equipment>(equipmentCollection);

  const handleAddEquipment = async () => {
    if (!equipmentCollection || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add equipment.' });
      return;
    }

    const equipmentId = uuidv4();
    const equipmentData: Equipment = {
      ...newEquipment,
      id: equipmentId,
      agencyId: user.uid,
      purchaseDate: purchaseDate ? format(purchaseDate, 'yyyy-MM-dd') : undefined,
      lastMaintenance: lastMaintenance ? format(lastMaintenance, 'yyyy-MM-dd') : undefined,
      nextMaintenance: nextMaintenance ? format(nextMaintenance, 'yyyy-MM-dd') : undefined,
    };

    try {
      await setDoc(doc(equipmentCollection, equipmentId), equipmentData);
      toast({
        title: 'Equipment Added',
        description: `${newEquipment.name} has been added to your inventory.`,
      });
      setIsAddEquipmentDialogOpen(false);
      setNewEquipment({ name: '', category: '', serialNumber: '', status: 'Available' });
      setPurchaseDate(undefined);
      setLastMaintenance(undefined);
      setNextMaintenance(undefined);
    } catch (e: any) {
      console.error('Error adding equipment:', e);
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    }
  };

  const getStatusBadgeVariant = (status: Equipment['status']) => {
    switch (status) {
      case 'Available':
        return 'default';
      case 'In Use':
        return 'secondary';
      case 'Under Maintenance':
        return 'destructive';
      default:
        return 'outline';
    }
  };


  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Equipment Inventory</h2>
        <Button onClick={() => setIsAddEquipmentDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Equipment
        </Button>
      </div>

      <Dialog open={isAddEquipmentDialogOpen} onOpenChange={setIsAddEquipmentDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Add New Equipment</DialogTitle>
            <DialogDescription>
              Enter the details for a new tool, vehicle, or piece of machinery.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={newEquipment.name} onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })} className="col-span-3" placeholder="e.g., Heavy Duty Power Drill"/>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">Category</Label>
              <Input id="category" value={newEquipment.category} onChange={(e) => setNewEquipment({ ...newEquipment, category: e.target.value })} className="col-span-3" placeholder="e.g., Power Tool" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="serialNumber" className="text-right">Serial #</Label>
              <Input id="serialNumber" value={newEquipment.serialNumber} onChange={(e) => setNewEquipment({ ...newEquipment, serialNumber: e.target.value })} className="col-span-3" />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select onValueChange={(value: Equipment['status']) => setNewEquipment({ ...newEquipment, status: value })} defaultValue={newEquipment.status}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Available">Available</SelectItem>
                        <SelectItem value="In Use">In Use</SelectItem>
                        <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Purchase Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !purchaseDate && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {purchaseDate ? format(purchaseDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={purchaseDate} onSelect={setPurchaseDate} /></PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Last Maintenance</Label>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !lastMaintenance && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {lastMaintenance ? format(lastMaintenance, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={lastMaintenance} onSelect={setLastMaintenance} /></PopoverContent>
              </Popover>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Next Maintenance</Label>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !nextMaintenance && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {nextMaintenance ? format(nextMaintenance, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={nextMaintenance} onSelect={setNextMaintenance} /></PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddEquipmentDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddEquipment}>Add Equipment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {isLoading && <p>Loading equipment...</p>}
      {error && <p className="text-destructive">Error: {error.message}</p>}

      {equipment && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Next Maintenance</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {equipment.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell><Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge></TableCell>
                <TableCell>{item.nextMaintenance ? format(new Date(item.nextMaintenance), 'PPP') : 'N/A'}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm">
                    <Wrench className="mr-2 h-4 w-4" /> View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
       {!isLoading && equipment?.length === 0 && <div className="text-center text-muted-foreground mt-8">No equipment found. Add some to get started.</div>}
    </div>
  );
}

    