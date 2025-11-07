"use client"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TransactionHistory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Skeleton } from "../ui/skeleton";

function getStatusColor(status?: string) {
  switch (status) {
    case 'completed':
      return 'default';
    case 'pending':
      return 'secondary';
    case 'failed':
      return 'destructive';
    default:
      return 'outline';
  }
}

function getTypeColor(type: TransactionHistory['transactionType']) {
    switch (type) {
      case 'investment':
        return 'text-red-500';
      case 'withdrawal':
        return 'text-blue-500';
      case 'profit':
        return 'text-green-500 dark:text-green-400';
      default:
        return ''
    }
}

export function TransactionHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const transactionsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/transactionHistory`),
      orderBy("transactionDate", "desc")
    );
  }, [user, firestore]);
  
  const { data: transactions, isLoading } = useCollection<TransactionHistory>(transactionsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">All Transactions</CardTitle>
        <CardDescription>A complete log of your account activity.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-6 w-20" /></TableCell>
              </TableRow>
            ))}
            {!isLoading && transactions && transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>
                  <div className={cn("font-medium capitalize", getTypeColor(transaction.transactionType))}>{transaction.transactionType}</div>
                </TableCell>
                <TableCell>{transaction.description}</TableCell>
                <TableCell>{transaction.amount.toLocaleString()} XAF</TableCell>
                <TableCell>{new Date(transaction.transactionDate).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  {transaction.status && 
                    <Badge variant={getStatusColor(transaction.status)} className="capitalize">{transaction.status}</Badge>
                  }
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && (!transactions || transactions.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  You have no transactions yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
