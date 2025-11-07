import { DepositForm } from "@/components/dashboard/deposit-form";
import { PageHeader } from "@/components/shared/page-header";

export default function DepositPage() {
    return (
        <div>
            <PageHeader 
                title="Deposit Funds"
                description="Top up your account balance to start investing."
            />
            <DepositForm />
        </div>
    )
}
