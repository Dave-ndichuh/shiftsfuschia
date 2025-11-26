'use client';
import { useMemo } from 'react';
import { AreaChart, BarChart, FileText, Hourglass, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, Line, Area, AreaChart as RechartsAreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Client, Feedback, Invoice, Timesheet } from '@/lib/types';
import { collection } from 'firebase/firestore';

export default function PerformanceAnalyticsPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const invoicesCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'invoices') : null
  , [firestore, user]);
  const { data: invoices, isLoading: invoicesLoading } = useCollection<Invoice>(invoicesCollection);

  const timesheetsCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'timesheets') : null
  , [firestore, user]);
  const { data: timesheets, isLoading: timesheetsLoading } = useCollection<Timesheet>(timesheetsCollection);
  
  const clientsCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'clients') : null
  , [firestore, user]);
  const { data: clients, isLoading: clientsLoading } = useCollection<Client>(clientsCollection);

  const feedbackCollection = useMemoFirebase(() =>
    user ? collection(firestore, 'agencies', user.uid, 'feedback') : null
  , [firestore, user]);
  const { data: feedback, isLoading: feedbackLoading } = useCollection<Feedback>(feedbackCollection);


  const overviewStats = useMemo(() => {
    if (!invoices || !timesheets || !feedback) {
      return { totalRevenue: 0, totalHours: 0, avgRating: 0 };
    }
    const totalRevenue = invoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalHours = timesheets.reduce((sum, ts) => sum + ts.hoursWorked, 0);
    const avgRating = feedback.length > 0 ? feedback.reduce((sum, fb) => sum + fb.rating, 0) / feedback.length : 0;
    
    return {
      totalRevenue,
      totalHours,
      avgRating
    };
  }, [invoices, timesheets, feedback]);

  const clientBillingData = useMemo(() => {
    if (!invoices || !clients) return [];
    
    const clientMap = new Map(clients.map(c => [c.id, c.name]));
    const billing = new Map<string, number>();

    invoices.forEach(invoice => {
      const clientName = clientMap.get(invoice.clientId) || 'Unknown Client';
      billing.set(clientName, (billing.get(clientName) || 0) + invoice.totalAmount);
    });

    return Array.from(billing.entries()).map(([name, amount]) => ({ name, amount })).sort((a,b) => b.amount - a.amount);
  }, [invoices, clients]);

  const revenueOverTimeData = useMemo(() => {
      if (!invoices) return [];
      const data = invoices
          .filter(inv => inv.status === 'Paid')
          .sort((a,b) => new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime())
          .map(inv => ({
              date: new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              revenue: inv.totalAmount
          }));
      return data;
  }, [invoices]);


  const isLoading = invoicesLoading || timesheetsLoading || clientsLoading || feedbackLoading;

  if(isLoading){
    return <p>Loading analytics...</p>
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${overviewStats.totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
            <p className="text-xs text-muted-foreground">From paid invoices</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours Worked</CardTitle>
            <Hourglass className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.totalHours.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Across all completed shifts</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Worker Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.avgRating.toFixed(1)} / 5</div>
            <p className="text-xs text-muted-foreground">From {feedback?.length || 0} client reviews</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
           <Card>
                <CardHeader>
                    <CardTitle>Hours Billed per Client</CardTitle>
                    <CardDescription>Top clients by billed amount.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={{}} className="h-[300px] w-full">
                        <RechartsBarChart accessibilityLayer data={clientBillingData} layout="vertical" margin={{ left: 20 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} width={100} />
                            <Tooltip
                                cursor={{ fill: 'hsl(var(--muted))' }}
                                content={<ChartTooltipContent formatter={(value) => `$${Number(value).toFixed(2)}`} />}
                            />
                            <Bar dataKey="amount" fill="hsl(var(--primary))" radius={4} />
                        </RechartsBarChart>
                    </ChartContainer>
                </CardContent>
           </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Revenue Over Time</CardTitle>
                    <CardDescription>Tracks revenue from paid invoices.</CardDescription>
                </CardHeader>
                <CardContent>
                   <ChartContainer config={{}} className="h-[300px] w-full">
                        <RechartsAreaChart accessibilityLayer data={revenueOverTimeData}>
                             <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                            <YAxis hide />
                            <Tooltip
                                 content={
                                    <ChartTooltipContent
                                        formatter={(value) => `$${Number(value).toFixed(2)}`}
                                        indicator="line"
                                    />
                                }
                            />
                            <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" />
                        </RechartsAreaChart>
                   </ChartContainer>
                </CardContent>
           </Card>
       </div>
    </div>
  );
}
