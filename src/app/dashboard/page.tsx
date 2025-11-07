import { Overview } from "@/components/dashboard/overview";
import { InvestmentPlanCard } from "@/components/dashboard/investment-plan-card";
import { ActiveInvestments } from "@/components/dashboard/active-investments";

export default function Dashboard() {
  return (
    <div className="flex-1 space-y-4">
      <Overview />
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight font-headline">My Active Investments</h2>
        <ActiveInvestments />
      </div>
    </div>
  );
}
