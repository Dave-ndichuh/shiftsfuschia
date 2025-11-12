"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, PlayCircle } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { useRouter } from "next/navigation";


export function Hero() {
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-image");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();

  return (
    <section className="relative py-20 sm:py-32">
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-background to-transparent"></div>
        <div className="absolute inset-0 bg-[url(/grid.svg)] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Connecting Agencies, Workers, and Clients.{" "}
              <span className="text-primary">Seamlessly.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Active Shifts is the all-in-one workforce management platform that
              brings together agencies, their workers, and client facilities.
              Schedule tasks, manage services, and streamline operations—all in
              one place.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" variant="accent" onClick={() => router.push('/signup')}>
                Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
               <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                    <Button size="lg" variant="outline">
                        <PlayCircle className="mr-2 h-5 w-5" /> Watch a Demo
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl p-0">
                    <DialogHeader className="p-6 pb-0">
                        <DialogTitle>Active Shifts Platform Demo</DialogTitle>
                    </DialogHeader>
                    <div className="aspect-video">
                        <iframe 
                            className="w-full h-full"
                            src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" 
                            title="YouTube video player" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen>
                        </iframe>
                    </div>
                </DialogContent>
            </Dialog>
            </div>
          </div>
          <div className="relative">
            {heroImage && (
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-primary/10">
                 <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    width={1200}
                    height={800}
                    className="w-full h-full object-cover"
                    priority
                    data-ai-hint={heroImage.imageHint}
                 />
                </div>
            )}
             <div className="absolute -bottom-4 -right-4 w-40 h-40 bg-gradient-to-tr from-primary to-accent rounded-full opacity-20 blur-3xl -z-10"></div>
             <div className="absolute -top-4 -left-4 w-40 h-40 bg-gradient-to-br from-primary to-accent rounded-full opacity-20 blur-3xl -z-10"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
