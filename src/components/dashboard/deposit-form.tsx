'use client';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Info, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

const MINIMUM_DEPOSIT = 4500;
const PAYMENT_NUMBER = '680312275';
const PAYMENT_NAME = 'Walters Shenor';

export function DepositForm() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const [amount, setAmount] = useState<number | string>('');
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDepositConfirmation = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to make a deposit.',
      });
      return;
    }
    const depositAmount = Number(amount);
    if (depositAmount < MINIMUM_DEPOSIT) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: `Minimum deposit amount is ${MINIMUM_DEPOSIT.toLocaleString()} XAF.`,
      });
      return;
    }

    setLoading(true);

    try {
      const depositDate = new Date().toISOString();
      // Create a pending deposit record
      const depositsRef = collection(firestore, `users/${user.uid}/deposits`);
      const newDepositRef = doc(depositsRef);
      await addDocumentNonBlocking(depositsRef, {
        id: newDepositRef.id,
        userId: user.uid,
        amount: depositAmount,
        depositDate: depositDate,
        status: 'pending',
      });

      // Create a pending transaction history record
      const transactionHistoryRef = collection(
        firestore,
        `users/${user.uid}/transactionHistory`
      );
      const newTransactionRef = doc(transactionHistoryRef);
      await addDocumentNonBlocking(transactionHistoryRef, {
        id: newTransactionRef.id,
        userId: user.uid,
        transactionType: 'deposit',
        amount: depositAmount,
        transactionDate: depositDate,
        description: 'Deposit pending confirmation',
        status: 'pending',
      });

      toast({
        title: 'Deposit Request Submitted',
        description:
          'Your deposit request has been sent for approval. Your balance will be updated once confirmed.',
      });
      setAmount('');
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Deposit submission failed:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="font-headline">Deposit Funds</CardTitle>
        <CardDescription>
          Enter the amount you wish to add to your balance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Please Note</AlertTitle>
          <AlertDescription>
            The minimum deposit amount is {MINIMUM_DEPOSIT.toLocaleString()} XAF.
          </AlertDescription>
        </Alert>
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (XAF)</Label>
          <Input
            id="amount"
            type="number"
            placeholder="e.g., 10000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
          />
        </div>
      </CardContent>
      <CardFooter>
        <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <AlertDialogTrigger asChild>
            <Button disabled={!amount || Number(amount) < MINIMUM_DEPOSIT}>
              Submit Deposit
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Complete Your Deposit</AlertDialogTitle>
              <AlertDialogDescription>
                To complete your deposit of{' '}
                <strong>{Number(amount).toLocaleString()} XAF</strong>, please
                send the funds to the following MTN Mobile Money account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="my-4 space-y-4 text-sm">
                <div className="p-4 rounded-lg bg-secondary/50 border border-input">
                    <p className="font-medium">Account Details:</p>
                    <p className="mt-1">
                        <strong>Name:</strong> {PAYMENT_NAME}
                    </p>
                    <p>
                        <strong>Number:</strong> {PAYMENT_NUMBER}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                        Service: MTN Mobile Money
                    </p>
                </div>
                <p className="text-muted-foreground">
                    After you have sent the money, click the button below to confirm. Your account will be credited once our team verifies the transaction.
                </p>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDepositConfirmation} disabled={loading}>
                 {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirm Deposit
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
