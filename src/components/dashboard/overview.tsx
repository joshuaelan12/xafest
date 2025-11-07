"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Percent, TrendingUp, Wallet, Coins } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import { Skeleton } from "../ui/skeleton";

function StatCard({ icon: Icon, title, value, description, isLoading }: { icon: React.ElementType, title: string, value: string, description: string, isLoading?: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-3/4" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function RoiCalculator({ monthlyRoi }: { monthlyRoi: number }) {
  const [amount, setAmount] = useState(1000);
  const [potentialReturn, setPotentialReturn] = useState((1000 * (monthlyRoi / 100)).toFixed(2));

  const calculateReturn = (investmentAmount: number) => {
    return (investmentAmount * (monthlyRoi / 100)).toFixed(2);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setAmount(value);
    setPotentialReturn(calculateReturn(value));
  };
  
  return (
    <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
            <CardTitle className="font-headline">ROI Calculator</CardTitle>
            <CardDescription>
                Estimate your potential monthly return based on our current average rate of {monthlyRoi}%.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4 items-end">
              <div className="grid gap-2">
                <Label htmlFor="investment-amount">Investment Amount (XAF)</Label>
                <Input id="investment-amount" type="number" value={amount} onChange={handleAmountChange} min="100" />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 text-center p-4 rounded-lg bg-secondary">
                  <p className="text-sm text-muted-foreground">Potential Monthly ROI</p>
                  <p className="text-2xl font-bold text-primary">{potentialReturn} XAF</p>
                </div>
              </div>
            </div>
        </CardContent>
    </Card>
  )
}

export function Overview() {
  const { stats, isLoading } = useUserDashboard();
  
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard 
        icon={Coins}
        title="Account Balance"
        value={`${stats.accountBalance.toLocaleString()} XAF`}
        description="Your available funds."
        isLoading={isLoading}
      />
      <StatCard 
        icon={Wallet}
        title="Total Investment"
        value={`${stats.totalInvestment.toLocaleString()} XAF`}
        description="Amount currently invested."
        isLoading={isLoading}
      />
      <StatCard 
        icon={TrendingUp}
        title="Total Profit"
        value={`${stats.totalProfit.toLocaleString()} XAF`}
        description="Lifetime earnings."
        isLoading={isLoading}
      />
      <StatCard 
        icon={DollarSign}
        title="Pending Withdrawals"
        value={`${stats.pendingWithdrawals.toLocaleString()} XAF`}
        description="Awaiting processing."
        isLoading={isLoading}
      />
       <RoiCalculator monthlyRoi={stats.monthlyRoi} />
    </div>
  );
}
