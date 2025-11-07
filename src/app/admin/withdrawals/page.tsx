import { WithdrawalRequests } from "@/components/admin/withdrawal-requests";
import { PageHeader } from "@/components/shared/page-header";

export default function AdminWithdrawalsPage() {
    return (
        <div>
            <PageHeader 
                title="Withdrawal Requests"
                description="Review and process pending withdrawal requests."
            />
            <WithdrawalRequests />
        </div>
    )
}
