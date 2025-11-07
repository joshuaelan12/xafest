"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Percent, TrendingUp, Wallet } from "lucide-react";
import { mockStats } from "@/lib/data";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

function StatCard({ icon: Icon, title, value, description }: { icon: React.ElementType, title: string, value: string, description: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function RoiCalculator() {
  const [amount, setAmount] = useState(1000);
  const [potentialReturn, setPotentialReturn] = useState((1000 * (mockStats.monthlyRoi / 100)).toFixed(2));

  const calculateReturn = (investmentAmount: number) => {
    return (investmentAmount * (mockStats.monthlyRoi / 100)).toFixed(2);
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
                Estimate your potential monthly return based on our current average rate of {mockStats.monthlyRoi}%.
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
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard 
        icon={Wallet}
        title="Total Investment"
        value={`${mockStats.totalInvestment.toLocaleString()} XAF`}
        description="Amount currently invested."
      />
      <StatCard 
        icon={TrendingUp}
        title="Total Profit"
        value={`${mockStats.totalProfit.toLocaleString()} XAF`}
        description="Lifetime earnings."
      />
      <StatCard 
        icon={DollarSign}
        title="Pending Withdrawals"
        value={`${mockStats.pendingWithdrawals.toLocaleString()} XAF`}
        description="Awaiting processing."
      />
      <StatCard 
        icon={Percent}
        title="Avg. Monthly ROI"
        value={`${mockStats.monthlyRoi}%`}
        description="Based on last month's performance."
      />
       <RoiCalculator />
    </div>
  );
}
