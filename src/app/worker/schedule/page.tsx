import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function ScheduleOverviewPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Schedule Overview</h2>
      <Card>
          <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">This feature is currently under development. Please check back later for your schedule overview.</p>
          </CardContent>
      </Card>
    </div>
  );
}
