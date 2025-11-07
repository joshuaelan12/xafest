"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { Flame, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type InvestmentPlan = {
    id: string;
    name: string;
    description: string;
    investmentAmount: number;
    rewardAmount: number;
    durationDays: number;
    dailyRoi: number;
};

type InvestmentPlanCardProps = {
  plan: InvestmentPlan;
  isSpecial?: boolean;
};

export function InvestmentPlanCard({ plan, isSpecial = false }: InvestmentPlanCardProps) {
    const { toast } = useToast();

    const handleInvest = () => {
        toast({
            title: "Investment Successful",
            description: `You have successfully invested in the ${plan.name}.`,
        });
    }

  return (
    <Card className={cn("flex flex-col border-primary/50 shadow-lg", isSpecial && "border-accent/50")}>
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle className="font-headline text-2xl">{plan.name}</CardTitle>
            <Badge variant="default" className={cn("bg-primary/10 text-primary border-primary/20", isSpecial && "bg-accent/10 text-accent-foreground border-accent/20")}>
                {isSpecial ? <Star className="w-3 h-3 mr-1" /> : <Flame className="w-3 h-3 mr-1" />}
                {isSpecial ? "Special" : "Popular"}
            </Badge>
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className={cn("text-center p-6 rounded-lg bg-secondary/50", isSpecial && "bg-accent/10")}>
            <p className="text-sm text-muted-foreground">Investment Amount</p>
            <p className={cn("text-4xl font-bold text-primary", isSpecial && "text-accent-foreground")}>{plan.investmentAmount.toLocaleString()} XAF</p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
            <div>
                <div className="font-bold text-lg">{plan.durationDays} Days</div>
                <div className="text-xs text-muted-foreground">Duration</div>
            </div>
             <div>
                <div className="font-bold text-lg">~{plan.dailyRoi.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground">Daily ROI</div>
            </div>
        </div>
        <div className="text-center p-4 rounded-lg bg-green-500/10 text-green-500">
            <p className="text-sm">Total Reward</p>
            <p className="text-2xl font-bold">{plan.rewardAmount.toLocaleString()} XAF</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button className={cn("w-full", isSpecial && "bg-accent text-accent-foreground hover:bg-accent/90")} onClick={handleInvest}>
            Invest Now
        </Button>
      </CardFooter>
    </Card>
  );
}
