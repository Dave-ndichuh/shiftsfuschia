import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ClipboardList, CalendarCheck, FileText } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "Step 1: Create & Post Shifts",
    description: "Agencies easily create jobs and post open shifts for their pool of qualified workers.",
  },
  {
    icon: Users,
    title: "Step 2: Workers Accept",
    description: "Workers get notified of available shifts, view details, and accept jobs directly from their device.",
  },
  {
    icon: CalendarCheck,
    title: "Step 3: Clients Confirm",
    description: "Clients can view scheduled workers, track shift progress, and confirm completed tasks in real-time.",
  },
  {
    icon: FileText,
    title: "Step 4: Automate & Analyze",
    description: "Timesheets are automatically generated, and agencies get powerful analytics to optimize operations.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Get started in minutes
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Our platform simplifies every step of the workforce management process.
          </p>
        </div>
        <div className="relative mt-16">
            <div className="absolute left-1/2 top-4 hidden h-full w-px -translate-x-1/2 border-l-2 border-dashed border-border lg:block"></div>
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            {steps.map((step, index) => (
              <div key={step.title} className="relative flex items-start gap-6 lg:gap-8">
                <div className="relative z-10 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <step.icon className="h-7 w-7" />
                    <div className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                        {index + 1}
                    </div>
                </div>
                <div className="flex-1">
                    <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                    <p className="mt-2 text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
