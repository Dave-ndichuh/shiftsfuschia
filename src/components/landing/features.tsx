import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { CheckCircle } from "lucide-react";

const features = [
  {
    name: "Efficient Scheduling & Task Assignment",
    description: "Our intuitive drag-and-drop calendar makes scheduling shifts a breeze. Assign tasks, manage availability, and fill open shifts in minutes, not hours.",
    points: [
      "Visual calendar view",
      "Automated shift reminders",
      "Template-based scheduling",
    ],
    image: PlaceHolderImages.find((img) => img.id === "feature-scheduling"),
  },
  {
    name: "Real-time Communication Hub",
    description: "Keep everyone in the loop with integrated messaging. Broadcast announcements, chat one-on-one, and ensure critical information reaches the right people instantly.",
    points: [
      "Group and private chats",
      "Push notifications",
      "Read receipts",
    ],
    image: PlaceHolderImages.find((img) => img.id === "feature-communication"),
  },
  {
    name: "Automated Timesheets & Payroll",
    description: "Say goodbye to manual data entry. Shifts are automatically converted into accurate timesheets, streamlining your payroll process and reducing errors.",
    points: [
      "GPS-based check-in/out",
      "Overtime calculation",
      "Payroll system integration",
    ],
    image: PlaceHolderImages.find((img) => img.id === "feature-timesheets"),
  },
  {
    name: "Insightful Reporting & Analytics",
    description: "Make data-driven decisions with powerful analytics. Track worker performance, monitor client costs, and gain valuable insights into your operations.",
    points: [
      "Customizable dashboards",
      "Exportable reports",
      "Performance metrics",
    ],
    image: PlaceHolderImages.find((img) => img.id === "feature-reporting"),
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-32 bg-secondary/50 dark:bg-secondary/20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need, all in one place
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Active Shifts provides a powerful suite of tools to manage your entire workforce ecosystem efficiently.
          </p>
        </div>
        <div className="mt-16 space-y-16">
          {features.map((feature, index) => (
            <div
              key={feature.name}
              className="flex flex-col-reverse gap-8 lg:grid lg:grid-cols-12 lg:gap-12"
            >
              <div
                className={`lg:col-span-5 ${
                  index % 2 === 0 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="flex h-full flex-col justify-center">
                    <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                      {feature.name}
                    </h3>
                    <p className="mt-4 text-muted-foreground">
                      {feature.description}
                    </p>
                    <ul className="mt-6 space-y-4">
                      {feature.points.map((point) => (
                        <li key={point} className="flex items-start">
                          <CheckCircle className="mr-3 mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                          <span className="text-muted-foreground">{point}</span>
                        </li>
                      ))}
                    </ul>
                </div>
              </div>
              <div
                className={`lg:col-span-7 ${
                  index % 2 === 0 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="overflow-hidden rounded-lg bg-background shadow-lg transition-shadow duration-300 hover:shadow-2xl">
                {feature.image && (
                  <Image
                    src={feature.image.imageUrl}
                    alt={feature.description}
                    width={600}
                    height={500}
                    className="w-full h-auto object-cover"
                    data-ai-hint={feature.image.imageHint}
                  />
                )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
