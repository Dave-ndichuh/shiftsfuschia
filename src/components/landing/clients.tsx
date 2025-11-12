import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  ClipboardList,
  Activity,
  ShieldCheck,
  Building,
} from "lucide-react";

const clientFeatures = [
  {
    name: "Service Requests",
    description:
      "Easily request new services or staff from your trusted agencies through a simple, streamlined interface.",
    icon: ClipboardList,
  },
  {
    name: "Real-time Updates",
    description:
      "Monitor task completion and worker activity with live updates, ensuring transparency and peace of mind.",
    icon: Activity,
  },
  {
    name: "Quality Control",
    description:
      "Provide feedback and ratings on service quality to maintain high standards and ensure satisfaction.",
    icon: ShieldCheck,
  },
  {
    name: "Multi-facility Management",
    description:
      "Manage service requests and monitor operations across multiple locations from a single, centralized dashboard.",
    icon: Building,
  },
];

export function Clients() {
  const clientImage = PlaceHolderImages.find((img) => img.id === "clients-image");
  return (
    <section id="clients" className="py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div className="flex flex-col gap-8">
            <div className="max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Simplified procurement for your business
                </h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  Request services from trusted agencies, monitor task completion, and manage multiple facilities. Simplify your procurement process.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {clientFeatures.map((feature) => (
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
            {clientImage && (
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-background shadow-2xl transition-shadow duration-300 hover:shadow-primary/20">
                <Image
                  src={clientImage.imageUrl}
                  alt={clientImage.description}
                  width={600}
                  height={450}
                  className="h-full w-full object-cover"
                  data-ai-hint={clientImage.imageHint}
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
