'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  Briefcase,
  Users,
  Building,
  CalendarDays,
  AreaChart,
  LogOut,
  HardHat,
  HeartHandshake,
  Wrench,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';

const menuItems = [
  {
    href: '/agency/workers',
    label: 'Worker Management',
    icon: Users,
  },
  {
    href: '/agency/clients',
    label: 'Client Management',
    icon: Building,
  },
  {
    href: '/agency/schedule',
    label: 'Task Scheduling',
    icon: CalendarDays,
  },
  {
    href: '/agency/equipment',
    label: 'Equipment',
    icon: Wrench,
  },
   {
    href: '/agency/billing',
    label: 'Billing',
    icon: FileText,
  },
  {
    href: '/agency/analytics',
    label: 'Performance Analytics',
    icon: AreaChart,
  },
  {
    href: '/worker',
    label: 'Worker Portal',
    icon: HardHat,
  },
  {
    href: '/client',
    label: 'Client Portal',
    icon: HeartHandshake,
  }
];

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = () => {
    auth.signOut();
    router.push('/login');
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Briefcase className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold">Active Shifts</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleSignOut}>
                <LogOut />
                <span>Log Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarRail />
      <SidebarInset>
        <div className="flex items-center gap-4 p-4 border-b">
          <SidebarTrigger />
          <h1 className="text-lg font-semibold">
            {menuItems.find((item) => pathname.startsWith(item.href))?.label || 'Dashboard'}
          </h1>
        </div>
        <main className="p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
