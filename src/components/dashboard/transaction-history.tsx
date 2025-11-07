import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockTransactions, Transaction } from "@/lib/data";
import { cn } from "@/lib/utils";

function getStatusVariant(status: Transaction['status']) {
  switch (status) {
    case 'Completed':
      return 'default';
    case 'Pending':
      return 'secondary';
    case 'Failed':
      return 'destructive';
  }
}

function getTypeColor(type: Transaction['type']) {
    switch (type) {
      case 'Investment':
        return 'text-red-500';
      case 'Withdrawal':
        return 'text-blue-500';
      case 'Profit':
        return 'text-green-500 dark:text-green-400';
    }
  }

export function TransactionHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">All Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTransactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>
                  <div className={cn("font-medium", getTypeColor(transaction.type))}>{transaction.type}</div>
                </TableCell>
                <TableCell>{transaction.amount.toLocaleString()} XAF</TableCell>
                <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={getStatusVariant(transaction.status)}>{transaction.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
