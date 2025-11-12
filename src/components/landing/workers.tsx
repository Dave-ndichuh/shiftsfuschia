import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Bell,
  Calendar,
  Hourglass,
  MessageSquare,
} from "lucide-react";

const workerFeatures = [
  {
    name: "Job Notifications",
    description:
      "Receive instant alerts for new job assignments that match your skills and availability. Never miss an opportunity.",
    icon: Bell,
  },
  {
    name: "Schedule Overview",
    description:
      "View your upcoming shifts, job details, and locations at a glance. Manage your work-life balance with ease.",
    icon: Calendar,
  },
  {
    name: "Time Tracking",
    description:
      "Easily clock in and out of shifts, submit timesheets, and track your hours for accurate and timely payments.",
    icon: Hourglass,
  },
  {
    name: "Direct Messaging",
    description:
      "Communicate directly with your agency for any questions or updates. Stay connected and informed.",
    icon: MessageSquare,
  },
];

export function Workers() {
  const workerImage = PlaceHolderImages.find((img) => img.id === "workers-image");
  return (
    <section id="workers" className="py-20 sm:py-32 bg-secondary/50 dark:bg-secondary/20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div className="relative">
            {workerImage && (
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-background shadow-2xl transition-shadow duration-300 hover:shadow-primary/20">
                <Image
                  src={workerImage.imageUrl}
                  alt={workerImage.description}
                  width={600}
                  height={450}
                  className="h-full w-full object-cover"
                  data-ai-hint={workerImage.imageHint}
                />
              </div>
            )}
             <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-gradient-to-tl from-accent to-primary rounded-full opacity-10 blur-3xl -z-10"></div>
          </div>
          <div className="flex flex-col gap-8">
            <div className="max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Tools for the modern worker
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                Receive job assignments, track your schedule, and communicate with your agency. Get paid on time and build your professional reputation.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {workerFeatures.map((feature) => (
                <div key={feature.name} className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {feature.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
