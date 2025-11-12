import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Star } from "lucide-react";

export function Testimonials() {
  const avatarImage = PlaceHolderImages.find((img) => img.id === "testimonial-avatar");

  return (
    <section id="testimonials" className="bg-secondary/50 dark:bg-secondary/20 py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Trusted by leading agencies
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See what our partners are saying about Active Shifts.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-xl">
          <Card className="shadow-lg">
            <CardContent className="p-8">
                <div className="flex space-x-1 text-primary mb-4">
                    <Star className="fill-current" />
                    <Star className="fill-current" />
                    <Star className="fill-current" />
                    <Star className="fill-current" />
                    <Star className="fill-current" />
                </div>
              <blockquote className="text-lg text-foreground">
                <p>
                  "Active Shifts has revolutionized how we manage our staff. Scheduling is 10x faster, and communication with our clients and workers has never been better. It's an essential tool for any modern staffing agency."
                </p>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-4">
                {avatarImage && (
                  <Avatar>
                    <AvatarImage 
                        src={avatarImage.imageUrl} 
                        alt="Maria Gonzalez"
                        data-ai-hint={avatarImage.imageHint}
                    />
                    <AvatarFallback>MG</AvatarFallback>
                  </Avatar>
                )}
                <div>
                  <div className="font-semibold text-foreground">Maria Gonzalez</div>
                  <div className="text-sm text-muted-foreground">Operations Manager, FlexStaff Solutions</div>
                </div>
              </figcaption>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
