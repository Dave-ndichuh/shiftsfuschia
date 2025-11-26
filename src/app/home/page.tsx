
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Agencies } from "@/components/landing/agencies";
import { Workers } from "@/components/landing/workers";
import { Clients } from "@/components/landing/clients";
import { Features } from "@/components/landing/features";
import { Testimonials } from "@/components/landing/testimonials";
import { Pricing } from "@/components/landing/pricing";
import { Contact } from "@/components/landing/contact";
import { Footer } from "@/components/landing/footer";

export default function Home({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const role =
    typeof searchParams.role === "string" ? searchParams.role : "agency";
  return (
    <div className="flex min-h-screen flex-col">
      <Header role={role} />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Agencies />
        <Workers />
        <Clients />
        <Features />
        <Testimonials />
        <Pricing />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
