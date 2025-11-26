
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, ClipboardCheck } from "lucide-react";

const pillars = [
  {
    icon: Building2,
    title: "For Agencies",
    description: "Streamline your operations, from scheduling and dispatch to payroll. Gain full visibility and control over your workforce.",
    bgColor: "bg-blue-100 dark:bg-blue-900/20",
    iconColor: "text-blue-600 dark:text-blue-400"
  },
  {
    icon: Users,
    title: "For Workers",
    description: "Find and accept shifts that fit your schedule. Communicate easily, track your hours, and get paid on time, every time.",
    bgColor: "bg-green-100 dark:bg-green-900/20",
    iconColor: "text-green-600 dark:text-green-400"
  },
  {
    icon: ClipboardCheck,
    title: "For Clients",
    description: "Request staff, monitor service delivery, and manage billing with ease. Ensure you always have the right people for the job.",
    bgColor: "bg-purple-100 dark:bg-purple-900/20",
    iconColor: "text-purple-600 dark:text-purple-400"
  },
];

export function Pillars() {
  return (
    <section id="pillars" className="py-20 sm:py-32 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            A Platform Built for Everyone
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Active Shifts is uniquely designed to meet the needs of every stakeholder in the workforce ecosystem.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          {pillars.map((pillar) => (
            <Card key={pillar.title} className="text-center transition-transform transform hover:-translate-y-2 hover:shadow-xl">
              <CardHeader className="items-center">
                <div className={`flex h-16 w-16 items-center justify-center rounded-full ${pillar.bgColor}`}>
                  <pillar.icon className={`h-8 w-8 ${pillar.iconColor}`} />
                </div>
                <CardTitle className="pt-4">{pillar.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{pillar.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
