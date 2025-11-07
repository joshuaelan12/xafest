import { InvestmentPlanCard } from "@/components/dashboard/investment-plan-card";
import { PageHeader } from "@/components/shared/page-header";

const starterPlan = {
    id: 'plan_starter',
    name: 'Starter Plan',
    description: 'A great starting point for new investors. Fixed-term investment with a high return.',
    investmentAmount: 5000,
    rewardAmount: 45000,
    durationDays: 90, 
    dailyRoi: 0,
};
const dailyReturn = (starterPlan.rewardAmount - starterPlan.investmentAmount) / starterPlan.durationDays;
starterPlan.dailyRoi = (dailyReturn / starterPlan.investmentAmount) * 100;


export default function InvestPage() {
    return (
        <div>
            <PageHeader 
                title="Investment Plans"
                description="Choose an investment plan that suits your financial goals. All plans have a fixed duration and a projected return."
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <InvestmentPlanCard plan={starterPlan} />
            </div>
        </div>
    )
}
