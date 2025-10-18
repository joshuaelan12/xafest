import { Overview } from "@/components/dashboard/overview";
import { InvestmentCard } from "@/components/dashboard/investment-card";
import { mockInvestments } from "@/lib/data";

export default function Dashboard() {
  return (
    <div className="flex-1 space-y-4">
      <Overview />
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight font-headline">Investment Opportunities</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockInvestments.map(investment => (
                <InvestmentCard key={investment.id} investment={investment} />
            ))}
        </div>
      </div>
    </div>
  );
}
