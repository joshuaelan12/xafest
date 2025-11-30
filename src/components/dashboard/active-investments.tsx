'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Progress } from "../ui/progress";
import { differenceInDays, format, parseISO } from "date-fns";
import { Skeleton } from "../ui/skeleton";
import type { Investment } from "@/lib/types";
import { collection, query, where } from "firebase/firestore";

export function ActiveInvestments() {
  const { user } = useUser();
  const firestore = useFirestore();

  const investmentsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/investments`),
      where('status', '==', 'active')
    );
  }, [user, firestore]);

  const { data: investments, isLoading } = useCollection<Investment>(investmentsQuery);

  const calculateProgress = (investmentDate: string, maturityDate: string) => {
    const start = parseISO(investmentDate);
    const end = parseISO(maturityDate);
    const today = new Date();

    const totalDuration = differenceInDays(end, start);
    const elapsed = differenceInDays(today, start);

    if (totalDuration <= 0) return 100;
    const progress = (elapsed / totalDuration) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };
  
  if (isLoading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-4 w-3/4" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-4 w-full" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
  }

  if (!investments || investments.length === 0) {
    return (
        <div className="text-center py-12 px-4 border rounded-lg bg-card">
            <h3 className="text-lg font-semibold">No Active Investments</h3>
            <p className="text-muted-foreground mt-2">You have not made any investments yet. Visit the "Invest" page to get started.</p>
        </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {investments.map((investment) => {
        const progress = calculateProgress(investment.investmentDate, investment.maturityDate);
        return (
          <Card key={investment.id}>
            <CardHeader>
              <CardTitle className="font-headline">{investment.planName}</CardTitle>
              <CardDescription>
                Invested: {investment.amount.toLocaleString()} XAF
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <div className="flex justify-between text-sm text-muted-foreground mb-1">
                    <span>Progress</span>
                    <span>{progress.toFixed(0)}%</span>
                </div>
                <Progress value={progress} />
              </div>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground">
                Matures on {format(parseISO(investment.maturityDate), 'MMM d, yyyy')}
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
