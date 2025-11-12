'use client';
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";


export function Cta() {
  const router = useRouter();
  return (
    <section id="cta" className="py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-primary/5 px-6 py-16 shadow-lg dark:bg-primary/10 sm:px-12 md:px-20">
            <div
            className="absolute inset-0 bg-[url(/grid.svg)] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"
            ></div>
             <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background"></div>
             <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background"></div>
          <div className="relative mx-auto max-w-md text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to streamline your workforce?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join Active Shifts today and experience the future of workforce management. Get started for free, no credit card required.
            </p>
            <Button size="lg" className="mt-8" variant="accent" onClick={() => router.push('/signup')}>
              Get Started for Free
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
