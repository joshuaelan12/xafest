import { InvestmentPlanCard } from "@/components/dashboard/investment-plan-card";
import { PageHeader } from "@/components/shared/page-header";

const starterPlan = {
    id: 'plan_starter',
    name: 'Starter Plan',
    description: 'A great starting point for new investors. Fixed-term investment with a high return.',
    investmentAmount: 5000,
    rewardAmount: 45000, // 5000 * 9
    durationDays: 30, 
    dailyRoi: 0,
};
const dailyReturnStarter = (starterPlan.rewardAmount - starterPlan.investmentAmount) / starterPlan.durationDays;
starterPlan.dailyRoi = (dailyReturnStarter / starterPlan.investmentAmount) * 100;

const intermediatePlan = {
    id: 'plan_intermediate',
    name: 'Intermediate Plan',
    description: 'A balanced plan for steady growth over a medium term.',
    investmentAmount: 100000,
    rewardAmount: 900000, // 100000 * 9
    durationDays: 60,
    dailyRoi: 0,
};
const dailyReturnIntermediate = (intermediatePlan.rewardAmount - intermediatePlan.investmentAmount) / intermediatePlan.durationDays;
intermediatePlan.dailyRoi = (dailyReturnIntermediate / intermediatePlan.investmentAmount) * 100;

const proPlan = {
    id: 'plan_pro',
    name: 'Pro Plan',
    description: 'For serious investors looking for significant returns over a longer period.',
    investmentAmount: 600000,
    rewardAmount: 5400000, // 600000 * 9
    durationDays: 90,
    dailyRoi: 0,
};
const dailyReturnPro = (proPlan.rewardAmount - proPlan.investmentAmount) / proPlan.durationDays;
proPlan.dailyRoi = (dailyReturnPro / proPlan.investmentAmount) * 100;


const christmasPlan = {
    id: 'plan_christmas',
    name: 'Christmas Plan',
    description: 'Save up for the holiday season with this special festive plan.',
    investmentAmount: 25000,
    rewardAmount: 225000, // 25000 * 9
    durationDays: 45,
    dailyRoi: 0,
    isSpecial: true,
};
const dailyReturnChristmas = (christmasPlan.rewardAmount - christmasPlan.investmentAmount) / christmasPlan.durationDays;
christmasPlan.dailyRoi = (dailyReturnChristmas / christmasPlan.investmentAmount) * 100;

const newYearPlan = {
    id: 'plan_new_year',
    name: 'New Year Plan',
    description: 'Start the new year strong with this limited-time investment.',
    investmentAmount: 30000,
    rewardAmount: 270000, // 30000 * 9
    durationDays: 50,
    dailyRoi: 0,
    isSpecial: true,
};
const dailyReturnNewYear = (newYearPlan.rewardAmount - newYearPlan.investmentAmount) / newYearPlan.durationDays;
newYearPlan.dailyRoi = (dailyReturnNewYear / newYearPlan.investmentAmount) * 100;


const standardPlans = [starterPlan, intermediatePlan, proPlan];
const specialPlans = [christmasPlan, newYearPlan];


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
                    <h2 className="text-2xl font-bold font-headline mb-4">Special Plans</h2>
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
