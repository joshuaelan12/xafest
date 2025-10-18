import { WithdrawForm } from "@/components/dashboard/withdraw-form";
import { PageHeader } from "@/components/shared/page-header";

export default function WithdrawPage() {
    return (
        <div>
            <PageHeader 
                title="Request Withdrawal"
                description="You can submit a withdrawal request on the 25th of each month. Requests are processed within 3 business days."
            />
            <WithdrawForm />
        </div>
    )
}