import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
         <div className="mb-4">
            <Button variant="outline" asChild>
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
         </div>
          <Card>
              <CardHeader>
                  <CardTitle>Contact Us</CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-muted-foreground">This feature is currently under development. Please check back later to contact our team.</p>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
