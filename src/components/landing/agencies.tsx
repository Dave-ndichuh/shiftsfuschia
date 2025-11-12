import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Users,
  LayoutGrid,
  CalendarDays,
  AreaChart,
} from "lucide-react";

const agencyFeatures = [
  {
    name: "Worker Management",
    description:
      "Onboard, manage, and communicate with your entire workforce from a centralized dashboard. Keep track of qualifications, availability, and performance.",
    icon: Users,
  },
  {
    name: "Client Portal",
    description:
      "Provide your clients with a dedicated portal to request services, track progress, and manage invoices, enhancing transparency and satisfaction.",
    icon: LayoutGrid,
  },
  {
    name: "Task Scheduling",
    description:
      "Build and assign schedules in minutes. Our smart scheduling tools help you optimize your workforce and ensure every shift is covered.",
    icon: CalendarDays,
  },
  {
    name: "Performance Analytics",
    description:
      "Gain valuable insights with comprehensive reports on worker performance, client profitability, and operational efficiency to drive growth.",
    icon: AreaChart,
  },
];

export function Agencies() {
  const agencyImage = PlaceHolderImages.find((img) => img.id === "agencies-image");
  return (
    <section id="agencies" className="py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div className="flex flex-col gap-8">
            <div className="max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Powerful tools to grow your agency
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                Manage your workforce, connect with clients, and schedule services efficiently. Access powerful tools to grow your agency and streamline operations.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {agencyFeatures.map((feature) => (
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
          <div className="relative order-first lg:order-last">
            {agencyImage && (
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-background shadow-2xl transition-shadow duration-300 hover:shadow-primary/20">
                <Image
                  src={agencyImage.imageUrl}
                  alt={agencyImage.description}
                  width={600}
                  height={450}
                  className="h-full w-full object-cover"
                  data-ai-hint={agencyImage.imageHint}
                />
              </div>
            )}
             <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-gradient-to-tr from-accent to-primary rounded-full opacity-10 blur-3xl -z-10"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
