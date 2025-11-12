
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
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
            <CardTitle className="text-3xl font-bold">Privacy Policy</CardTitle>
            <CardDescription>Last updated: {lastUpdated}</CardDescription>
          </CardHeader>
          <CardContent className="prose prose-sm sm:prose-base max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary/80">
            <p>
              Welcome to Active Shifts ("we," "our," or "us"). We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8">1. Information We Collect</h2>
            <p>We may collect information about you in a variety of ways. The information we may collect on the platform includes:</p>
            
            <h3 className="text-xl font-semibold mt-4">Personal Data</h3>
            <p>
              Personally identifiable information, such as your name, email address, phone number, and demographic information, that you voluntarily give to us when you register with the platform or when you choose to participate in various activities related to the platform.
            </p>

            <h3 className="text-xl font-semibold mt-4">Financial Data</h3>
            <p>
                Financial information, such as data related to your payment method (e.g., valid credit card number, card brand, expiration date) that we may collect when you pay for services. We store only very limited, if any, financial information that we collect. Otherwise, all financial information is stored by our payment processors (e.g., Stripe, PayPal), and you are encouraged to review their privacy policy.
            </p>

            <h2 className="text-2xl font-semibold mt-8">2. How We Use Your Information</h2>
            <p>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the platform to:</p>
            <ul>
              <li>Create and manage your account.</li>
              <li>Process your transactions and send you related information, including confirmations and invoices.</li>
              <li>Email you regarding your account or order.</li>
              <li>Enable user-to-user communications.</li>
              <li>Monitor and analyze usage and trends to improve your experience with the platform.</li>
              <li>Notify you of updates to the platform.</li>
            </ul>

            <h2 className="text-2xl font-semibold mt-8">3. Disclosure of Your Information</h2>
            <p>We may share information we have collected about you in certain situations. Your information may be disclosed as follows:</p>
            <ul>
                <li><strong>By Law or to Protect Rights:</strong> If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others.</li>
                <li><strong>Third-Party Service Providers:</strong> We may share your information with third parties that perform services for us or on our behalf, including payment processing, data analysis, email delivery, hosting services, and customer service.</li>
                <li><strong>Business Transfers:</strong> We may share or transfer your information in connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business to another company.</li>
            </ul>

            <h2 className="text-2xl font-semibold mt-8">4. Security of Your Information</h2>
            <p>
              We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
            </p>

            <h2 className="text-2xl font-semibold mt-8">5. Your Privacy Rights</h2>
            <p>
              Depending on your location, you may have the following rights regarding your personal data:
            </p>
            <ul>
                <li>The right to access – You have the right to request copies of your personal data.</li>
                <li>The right to rectification – You have the right to request that we correct any information you believe is inaccurate.</li>
                <li>The right to erasure – You have the right to request that we erase your personal data, under certain conditions.</li>
            </ul>

            <h2 className="text-2xl font-semibold mt-8">6. Contact Us</h2>
            <p>
              If you have questions or comments about this Privacy Policy, please contact us at:
            </p>
            <p className="font-semibold">
                Active Shifts, Inc. <br/>
                123 Main Street <br/>
                Anytown, USA 12345 <br/>
                Email: privacy@activeshifts.com
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
