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
import type { Investment } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

type InvestmentCardProps = {
  investment: Investment;
};

export function InvestmentCard({ investment }: InvestmentCardProps) {
    const { toast } = useToast();

    const handleInvest = () => {
        toast({
            title: "Investment Successful",
            description: `You have invested in ${investment.name}.`,
        });
    }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline">{investment.name}</CardTitle>
        <CardDescription>{investment.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex justify-between items-baseline">
            <div className="text-sm text-muted-foreground">Projected APY</div>
            <div className="text-3xl font-bold text-primary">{investment.apy}%</div>
        </div>
        <div className="flex justify-between items-baseline mt-2">
            <div className="text-sm text-muted-foreground">Min. Investment</div>
            <div className="font-semibold">{investment.minInvestment.toLocaleString()} XAF</div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={handleInvest}>
            Invest Now
        </Button>
      </CardFooter>
    </Card>
  );
}
