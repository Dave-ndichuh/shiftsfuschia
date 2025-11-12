
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TermsOfServicePage() {
  const lastUpdated = "November 12, 2025";

  return (
    <div className="bg-background py-12 sm:py-16">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
            <Button variant="outline" asChild>
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
         </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold">Terms of Service</CardTitle>
            <CardDescription>Last updated: {lastUpdated}</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-sm sm:prose-base max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary/80">
            <h2 className="text-2xl font-semibold mt-8">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the Active Shifts platform ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, then you may not access the Service.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8">2. Description of Service</h2>
            <p>
              Active Shifts provides a workforce management platform that connects staffing agencies, workers, and clients. The Service includes tools for scheduling, communication, time tracking, and invoicing.
            </p>

            <h2 className="text-2xl font-semibold mt_8">3. User Accounts</h2>
            <p>
              To use certain features of the Service, you must register for an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete. You are responsible for safeguarding your password.
            </p>

            <h2 className="text-2xl font-semibold mt-8">4. Fees and Payment</h2>
            <p>
                Certain aspects of the Service may be provided for a fee or other charge. If you elect to use paid aspects of the Service, you agree to the pricing and payment terms. Active Shifts may add new services for additional fees and charges, or amend fees and charges for existing services, at any time in its sole discretion.
            </p>
            <p>
                Our revenue model includes subscription fees, transaction fees on payments processed, and commission on worker earnings as detailed on our Pricing page. All fees are non-refundable.
            </p>

            <h2 className="text-2xl font-semibold mt-8">5. Termination</h2>
            <p>
              We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation, including but not limited to a breach of the Terms.
            </p>

            <h2 className="text-2xl font-semibold mt-8">6. Limitation of Liability</h2>
            <p>
              In no event shall Active Shifts, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8">7. Governing Law</h2>
            <p>
                These Terms shall be governed and construed in accordance with the laws of the State of Delaware, United States, without regard to its conflict of law provisions.
            </p>

            <h2 className="text-2xl font-semibold mt-8">8. Changes</h2>
            <p>
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide at least 30 days' notice prior to any new terms taking effect.
            </p>

            <h2 className="text-2xl font-semibold mt-8">9. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at:
            </p>
            <p className="font-semibold">
                Active Shifts, Inc. <br/>
                123 Main Street <br/>
                Anytown, USA 12345 <br/>
                Email: legal@activeshifts.com
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
