import { InvestmentPlanCard } from "@/components/dashboard/investment-plan-card";
import { PageHeader } from "@/components/shared/page-header";

const calculateDailyRoi = (investmentAmount: number, rewardAmount: number, durationDays: number) => {
    const dailyReturn = (rewardAmount - investmentAmount) / durationDays;
    return (dailyReturn / investmentAmount) * 100;
};

const createPlan = (id: string, name: string, investmentAmount: number, durationDays: number, isSpecial = false, description?: string) => {
    const rewardAmount = investmentAmount * 9;
    return {
        id,
        name,
        description: description || `Invest ${investmentAmount.toLocaleString()} XAF for ${durationDays} days and get a total reward of ${rewardAmount.toLocaleString()} XAF.`,
        investmentAmount,
        rewardAmount,
        durationDays,
        dailyRoi: calculateDailyRoi(investmentAmount, rewardAmount, durationDays),
        isSpecial,
    };
};

// Tiered Durations
const DURATION_30_DAYS = 30;
const DURATION_60_DAYS = 60;
const DURATION_90_DAYS = 90;

const standardPlans = [
    createPlan('plan_5k', 'Bronze Plan', 5000, DURATION_30_DAYS),
    createPlan('plan_10k', 'Silver Plan', 10000, DURATION_30_DAYS),
    createPlan('plan_30k', 'Gold Plan', 30000, DURATION_30_DAYS),
];

const premiumPlans = [
    createPlan('plan_60k', 'Platinum Plan', 60000, DURATION_60_DAYS),
    createPlan('plan_100k', 'Emerald Plan', 100000, DURATION_60_DAYS),
    createPlan('plan_150k', 'Ruby Plan', 150000, DURATION_60_DAYS),
];

const vipPlans = [
     createPlan('plan_300k', 'Diamond Plan', 300000, DURATION_90_DAYS),
     createPlan('plan_600k', 'Crown Plan', 600000, DURATION_90_DAYS),
     createPlan('plan_1m', 'Sovereign Plan', 1000000, DURATION_90_DAYS),
];


const specialPlans = [
    createPlan('plan_christmas', 'Christmas Special', 25000, 45, true, 'Save up for the holiday season with this special festive plan.'),
    createPlan('plan_new_year', 'New Year Kickstart', 30000, 50, true, 'Start the new year strong with this limited-time investment.'),
];


export default function InvestPage() {
    return (
        <div>
            <PageHeader 
                title="Investment Plans"
                description="Choose an investment plan that suits your financial goals. All plans have a fixed duration and a projected return."
            />

            <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold font-headline mb-4">Standard Plans</h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {standardPlans.map(plan => (
                             <InvestmentPlanCard key={plan.id} plan={plan} />
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline mt-8 mb-4">Premium Plans</h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {premiumPlans.map(plan => (
                             <InvestmentPlanCard key={plan.id} plan={plan} />
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline mt-8 mb-4">VIP Plans</h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {vipPlans.map(plan => (
                             <InvestmentPlanCard key={plan.id} plan={plan} />
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline mt-8 mb-4">Special Plans</h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {specialPlans.map(plan => (
                             <InvestmentPlanCard key={plan.id} plan={plan} isSpecial />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
