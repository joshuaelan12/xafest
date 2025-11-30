'use client';

import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { Investment } from '@/lib/types';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';
import { differenceInDays, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { PiggyBank } from 'lucide-react';

export function EarningsCard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const investmentsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `users/${user.uid}/investments`));
  }, [user, firestore]);

  const { data: investments, isLoading } =
    useCollection<Investment>(investmentsQuery);

  const totalEarnings = useMemo(() => {
    if (!investments) return 0;

    return investments.reduce((total, investment) => {
      const investmentDate = parseISO(investment.investmentDate);
      const maturityDate = parseISO(investment.maturityDate);
      const today = new Date();

      if (investment.status === 'matured') {
        const totalDuration = differenceInDays(maturityDate, investmentDate);
        const totalProfit = investment.amount * (investment.roiRate / 100) * totalDuration;
        return total + totalProfit;
      }

      // For active investments, calculate profit up to today
      const daysElapsed = differenceInDays(today, investmentDate);
      if (daysElapsed <= 0) {
        return total;
      }
      
      const profitSoFar = investment.amount * (investment.roiRate / 100) * daysElapsed;
      return total + profitSoFar;
    }, 0);
  }, [investments]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          Withdrawable Earnings
        </CardTitle>
        <PiggyBank className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-3/4" />
        ) : (
          <div className="text-2xl font-bold">
            {totalEarnings.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            XAF
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Total profit earned from all investments.
        </p>
      </CardContent>
    </Card>
  );
}
