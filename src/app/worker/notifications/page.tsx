import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function JobNotificationsPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Job Notifications</h2>
       <Card>
          <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">This feature is currently under development. Please check back later for job notifications.</p>
          </CardContent>
      </Card>
    </div>
  );
}
