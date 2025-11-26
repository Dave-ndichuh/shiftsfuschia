'use client';

import { useState, useEffect } from 'react';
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
import { PlusCircle, Pencil } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format, parse } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export default function EquipmentManagementPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEquipment, setCurrentEquipment] = useState<Partial<Equipment>>({});
  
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
  
  useEffect(() => {
    if (!isFormDialogOpen) {
      // Reset form when dialog is closed
      setCurrentEquipment({});
      setIsEditing(false);
    }
  }, [isFormDialogOpen]);

  const handleOpenDialog = (equipmentItem?: Equipment) => {
    if (equipmentItem) {
      setIsEditing(true);
      setCurrentEquipment({
        ...equipmentItem,
      });
    } else {
      setIsEditing(false);
      setCurrentEquipment({
        status: 'Available',
      });
    }
    setIsFormDialogOpen(true);
  };
  
  const handleFormSubmit = async () => {
    if (!equipmentCollection || !user || !currentEquipment.name || !currentEquipment.category || !currentEquipment.status) {
        toast({ variant: 'destructive', title: 'Error', description: 'Name, category, and status are required fields.' });
        return;
    }

    const equipmentId = isEditing ? currentEquipment.id! : uuidv4();
    
    const equipmentData: Equipment = {
        id: equipmentId,
        agencyId: user.uid,
        name: currentEquipment.name,
        category: currentEquipment.category,
        status: currentEquipment.status,
        serialNumber: currentEquipment.serialNumber || '',
        purchaseDate: currentEquipment.purchaseDate,
        lastMaintenance: currentEquipment.lastMaintenance,
        nextMaintenance: currentEquipment.nextMaintenance,
    };
    
    const equipmentRef = doc(equipmentCollection, equipmentId);

    setDoc(equipmentRef, equipmentData, { merge: isEditing })
    .then(() => {
        toast({
            title: `Equipment ${isEditing ? 'Updated' : 'Added'}`,
            description: `${equipmentData.name} has been successfully ${isEditing ? 'updated' : 'added'}.`,
        });
        setIsFormDialogOpen(false);
    })
    .catch((e: any) => {
        console.error('Error saving equipment:', e);
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: equipmentRef.path,
                operation: isEditing ? 'update' : 'create',
                requestResourceData: equipmentData
            })
        );
    });
  };
  
  const handleDateChange = (field: keyof Equipment, date: Date | undefined) => {
    if (date) {
        setCurrentEquipment(prev => ({...prev, [field]: format(date, 'yyyy-MM-dd')}));
    } else {
        setCurrentEquipment(prev => ({...prev, [field]: undefined}));
    }
  };

  const parseDate = (dateString: string | undefined): Date | undefined => {
    if (!dateString) return undefined;
    try {
        return parse(dateString, 'yyyy-MM-dd', new Date());
    } catch (e) {
        return undefined;
    }
  }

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
        <Button onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Equipment
        </Button>
      </div>

      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Equipment' : 'Add New Equipment'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update the details for this piece of equipment.' : 'Enter the details for a new tool, vehicle, or piece of machinery.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={currentEquipment.name || ''} onChange={(e) => setCurrentEquipment({ ...currentEquipment, name: e.target.value })} className="col-span-3" placeholder="e.g., Heavy Duty Power Drill"/>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">Category</Label>
              <Input id="category" value={currentEquipment.category || ''} onChange={(e) => setCurrentEquipment({ ...currentEquipment, category: e.target.value })} className="col-span-3" placeholder="e.g., Power Tool" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="serialNumber" className="text-right">Serial #</Label>
              <Input id="serialNumber" value={currentEquipment.serialNumber || ''} onChange={(e) => setCurrentEquipment({ ...currentEquipment, serialNumber: e.target.value })} className="col-span-3" />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select onValueChange={(value: Equipment['status']) => setCurrentEquipment({ ...currentEquipment, status: value })} value={currentEquipment.status}>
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
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !currentEquipment.purchaseDate && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {currentEquipment.purchaseDate ? format(parseDate(currentEquipment.purchaseDate)!, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={parseDate(currentEquipment.purchaseDate)} onSelect={(d) => handleDateChange('purchaseDate', d)} /></PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Last Maintenance</Label>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !currentEquipment.lastMaintenance && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {currentEquipment.lastMaintenance ? format(parseDate(currentEquipment.lastMaintenance)!, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={parseDate(currentEquipment.lastMaintenance)} onSelect={(d) => handleDateChange('lastMaintenance', d)} /></PopoverContent>
              </Popover>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Next Maintenance</Label>
              <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full col-span-3 justify-start text-left font-normal", !currentEquipment.nextMaintenance && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {currentEquipment.nextMaintenance ? format(parseDate(currentEquipment.nextMaintenance)!, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={parseDate(currentEquipment.nextMaintenance)} onSelect={(d) => handleDateChange('nextMaintenance', d)} /></PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleFormSubmit}>{isEditing ? 'Update Equipment' : 'Add Equipment'}</Button>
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
                  <Button variant="outline" size="sm" onClick={() => handleOpenDialog(item)}>
                    <Pencil className="mr-2 h-4 w-4" /> Edit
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
