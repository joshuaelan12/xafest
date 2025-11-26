'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import type { TransactionHistory } from '@/lib/types';
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

export function ReferralHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  // Query transaction history for referral bonuses
  const referralsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/transactionHistory`),
      where('transactionType', '==', 'referral_bonus'),
      orderBy('transactionDate', 'desc')
    );
  }, [user, firestore]);

  const { data: referrals, isLoading } =
    useCollection<TransactionHistory>(referralsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Referral Bonus History</CardTitle>
        <CardDescription>
          A log of bonuses you have earned from referring new users.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bonus From</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Bonus Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-4 w-20 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading &&
                referrals &&
                referrals.length > 0 &&
                referrals.map((referral) => (
                  <TableRow key={referral.id}>
                    <TableCell className="font-medium">
                      {referral.description}
                    </TableCell>
                    <TableCell>
                      {new Date(referral.transactionDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right font-medium text-green-500">
                      +{referral.amount.toLocaleString()} XAF
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading && (!referrals || referrals.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    You have not earned any referral bonuses yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
