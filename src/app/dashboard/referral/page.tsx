import { PageHeader } from "@/components/shared/page-header";
import { ReferralInfo } from "@/components/dashboard/referral-info";
import { ReferralHistory } from "@/components/dashboard/referral-history";

export default function ReferralPage() {
  return (
    <div>
      <PageHeader
        title="Refer a Friend"
        description="Share your code to earn bonuses when your friends invest."
      />
      <div className="space-y-8">
        <ReferralInfo />
        <ReferralHistory />
      </div>
    </div>
  );
}
