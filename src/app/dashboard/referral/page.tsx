import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ReferralPage() {
  return (
    <div>
      <PageHeader
        title="Referral Program"
        description="This feature is currently disabled."
      />
      <Card>
          <CardHeader>
              <CardTitle>Feature Not Available</CardTitle>
              <CardDescription>The referral program is not active at this time. Please check back later.</CardDescription>
          </CardHeader>
          <CardContent>
              <p>We are working on improving our services. Thank you for your understanding.</p>
          </CardContent>
      </Card>
    </div>
  );
}
