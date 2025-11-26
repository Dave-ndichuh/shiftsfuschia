
"use client";

import {
  Briefcase,
  Users,
  Building,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const roles = [
  {
    name: "Agency",
    description: "Manage your workforce, clients, and operations.",
    icon: Briefcase,
    href: "/home?role=agency",
  },
  {
    name: "Worker",
    description: "Find jobs, track your schedule, and get paid.",
    icon: Users,
    href: "/home?role=worker",
  },
  {
    name: "Client",
    description: "Request services and monitor task completion.",
    icon: Building,
    href: "/home?role=client",
  },
];

export function RoleSelector() {
  return (
    <Card className="w-full max-w-4xl shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Welcome to Active Shifts
            </h1>
        </div>
        <CardTitle className="text-2xl">
          Who are you in the world of work?
        </CardTitle>
        <CardDescription>
          Select your role to get started with a tailored experience.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-3">
        {roles.map((role) => (
          <Link key={role.name} href={role.href} passHref>
            <Card className="group flex h-full transform flex-col text-center transition-all duration-300 hover:scale-105 hover:border-primary hover:shadow-primary/20">
              <CardHeader>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <role.icon className="h-8 w-8" />
                </div>
                <CardTitle>{role.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between">
                <p className="text-muted-foreground">{role.description}</p>
                <Button variant="ghost" className="mt-4 w-full justify-center">
                  Continue as {role.name}
                  <ArrowRight className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
