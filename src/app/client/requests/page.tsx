import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function ServiceRequestsPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Service Requests</h2>
      <Card>
          <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">This feature is currently under development. Please check back later to manage service requests.</p>
          </CardContent>
      </Card>
    </div>
  );
}
