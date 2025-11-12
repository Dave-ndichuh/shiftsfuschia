import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function FacilityManagementPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Facility Management</h2>
      <Card>
          <CardHeader>
              <CardTitle>Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">This feature is currently under development. Please check back later to manage your facilities.</p>
          </CardContent>
      </Card>
    </div>
  );
}
