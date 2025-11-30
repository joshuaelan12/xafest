import { EarningsHistory } from "@/components/dashboard/earnings-history";
import { PageHeader } from "@/components/shared/page-header";

export default function EarningsPage() {
    return (
        <div>
            <PageHeader
                title="Earnings History"
                description="View a history of your daily profits from all investments."
            />
            <EarningsHistory />
        </div>
    )
}
