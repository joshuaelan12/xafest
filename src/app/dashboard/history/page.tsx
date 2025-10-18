import { TransactionHistory } from "@/components/dashboard/transaction-history";
import { PageHeader } from "@/components/shared/page-header";

export default function HistoryPage() {
    return (
        <div>
            <PageHeader
                title="Transaction History"
                description="View a complete record of your account activity."
            />
            <TransactionHistory />
        </div>
    )
}