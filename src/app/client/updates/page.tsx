import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function RealTimeUpdatesPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Real-time Updates</h2>
      <Card>
          <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">This feature is currently under development. Please check back later for real-time updates on your services.</p>
          </CardContent>
      </Card>
    </div>
  );
}
