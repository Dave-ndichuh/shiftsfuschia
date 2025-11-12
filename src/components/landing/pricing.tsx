
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

const tiers = [
    {
        name: "Free",
        price: "$0",
        priceDescription: "/month",
        description: "For small teams getting started.",
        features: [
            "Basic Scheduling",
            "Limited to 10 Workers",
            "No Invoicing",
            "No Analytics"
        ],
        buttonText: "Get Started",
        variant: "outline"
    },
    {
        name: "Pro",
        price: "$199",
        priceDescription: "/month",
        description: "For growing agencies that need more power.",
        features: [
            "AI Worker Matching",
            "Compliance Tools",
            "Automated Invoicing",
            "Real-Time Reporting",
            "Unlimited Workers"
        ],
        buttonText: "Choose Pro",
        variant: "accent",
        popular: true
    },
    {
        name: "Enterprise",
        price: "$499",
        priceDescription: "/month",
        description: "For large agencies with custom needs.",
        features: [
            "Everything in Pro",
            "Full API Access",
            "Custom Branding",
            "Dedicated Support",
            "Multi-Facility Management"
        ],
        buttonText: "Contact Sales",
        variant: "outline"
    }
];

export function Pricing() {
    const router = useRouter();
  return (
    <section id="pricing" className="py-20 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Choose the right plan for your business
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Transparent pricing with no hidden fees. Scale up as you grow.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          {tiers.map((tier) => (
            <Card key={tier.name} className={`flex flex-col ${tier.popular ? 'border-primary shadow-lg' : ''}`}>
              <CardHeader className="relative">
                {tier.popular && <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 px-3 py-1 text-sm font-semibold tracking-wide text-primary-foreground bg-primary rounded-full shadow-md">POPULAR</div>}
                <CardTitle>{tier.name}</CardTitle>
                <CardDescription>{tier.description}</CardDescription>
                <div>
                    <span className="text-4xl font-bold">{tier.price}</span>
                    <span className="text-muted-foreground">{tier.priceDescription}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-4">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <Check className="mr-3 mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant={tier.variant as any} onClick={() => router.push('/signup')}>
                  {tier.buttonText}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
