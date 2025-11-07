'use client';

import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { Investment, TransactionHistory, WithdrawalRequest } from '@/lib/types';
import { collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

export function useUserDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const investmentsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/investments`),
      where('status', '==', 'active')
    );
  }, [user, firestore]);

  const withdrawalsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/withdrawalRequests`),
      where('status', '==', 'pending')
    );
  }, [user, firestore]);

  const transactionsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/transactionHistory`);
  }, [user, firestore]);

  const { data: investments, isLoading: investmentsLoading } =
    useCollection<Investment>(investmentsQuery);
  const { data: withdrawals, isLoading: withdrawalsLoading } =
    useCollection<WithdrawalRequest>(withdrawalsQuery);
  const { data: transactions, isLoading: transactionsLoading } =
    useCollection<TransactionHistory>(transactionsQuery);

  const stats = useMemo(() => {
    const totalInvestment =
      investments?.reduce((acc, inv) => acc + inv.amount, 0) ?? 0;

    const pendingWithdrawals =
      withdrawals?.reduce((acc, w) => acc + w.amount, 0) ?? 0;

    const totalProfit =
      transactions
        ?.filter(
          (t) =>
            (t.transactionType === 'profit' || t.transactionType === 'referral_bonus') &&
            t.status === 'completed'
        )
        .reduce((acc, t) => acc + t.amount, 0) ?? 0;

    const accountBalance =
      transactions?.reduce((acc, t) => {
        if (t.status === 'completed') {
          if (
            t.transactionType === 'deposit' ||
            t.transactionType === 'profit' ||
            t.transactionType === 'referral_bonus'
          ) {
            return acc + t.amount;
          }
          if (
            t.transactionType === 'investment' ||
            t.transactionType === 'withdrawal'
          ) {
            return acc - t.amount;
          }
        }
        return acc;
      }, 0) ?? 0;

    // Mock ROI for now as it's complex to calculate from this data
    const monthlyRoi = 5.5;

    return {
      totalInvestment,
      totalProfit,
      pendingWithdrawals,
      monthlyRoi,
      accountBalance,
    };
  }, [investments, withdrawals, transactions]);

  const isLoading =
    investmentsLoading || withdrawalsLoading || transactionsLoading;

  return {
    stats,
    investments,
    transactions,
    isLoading,
  };
}
