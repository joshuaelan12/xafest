import { DepositRequests } from "@/components/admin/deposit-requests";
import { PageHeader } from "@/components/shared/page-header";

export default function AdminDepositsPage() {
    return (
        <div>
            <PageHeader 
                title="Deposit Requests"
                description="Review and process pending deposit requests from users."
            />
            <DepositRequests />
        </div>
    )
}
