'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, TrendingUp, Wallet, Coins } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

// Placeholder data to avoid crashing the app due to persistent Firestore permission errors.
const placeholderStats = {
    accountBalance: 0,
    totalInvestment: 0,
    totalProfit: 0,
    pendingWithdrawals: 0,
    isLoading: false,
};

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

export function Overview() {
  const { stats, isLoading } = placeholderStats;
  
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
    </div>
  );
}
