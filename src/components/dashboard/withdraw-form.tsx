'use client';
import { useEffect, useState } from 'react';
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
import { AlertCircle, Info } from 'lucide-react';
import {
  useFirestore,
  useUser,
  setDocumentNonBlocking,
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

const MINIMUM_WITHDRAWAL = 20000;
const ALLOWED_DAYS = [23, 24, 25];
const START_HOUR = 10; // 10 AM
const END_HOUR = 18; // 6 PM
const DUMMY_BALANCE = 0; // Placeholder

export function WithdrawForm() {
  const { toast } = useToast();
  const [amount, setAmount] = useState<number | string>('');
  const [isWithdrawalWindowOpen, setIsWithdrawalWindowOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');

  const { user } = useUser();
  const firestore = useFirestore();
  // Using a placeholder for stats to avoid the failing hook
  const isLoading = false;
  const stats = { accountBalance: DUMMY_BALANCE };

  useEffect(() => {
    const checkWithdrawalWindow = () => {
      const now = new Date();
      const day = now.getDate();
      const hour = now.getHours();

      if (ALLOWED_DAYS.includes(day) && hour >= START_HOUR && hour < END_HOUR) {
        setIsWithdrawalWindowOpen(true);
        const endOfWindow = new Date(now);
        endOfWindow.setHours(END_HOUR, 0, 0, 0);
        const diff = endOfWindow.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeRemaining(`${hours}h ${minutes}m remaining`);
      } else {
        setIsWithdrawalWindowOpen(false);
        setTimeRemaining('');
      }
    };

    checkWithdrawalWindow();
    const interval = setInterval(checkWithdrawalWindow, 60000); // Check every minute
    setIsClient(true);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to make a withdrawal.',
      });
      return;
    }

    const withdrawalAmount = Number(amount);

    if (withdrawalAmount < MINIMUM_WITHDRAWAL) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: `Minimum withdrawal amount is ${MINIMUM_WITHDRAWAL.toLocaleString()} XAF.`,
      });
      return;
    }

    if (withdrawalAmount > stats.accountBalance) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Balance',
        description: 'Your withdrawal amount exceeds your available balance.',
      });
      return;
    }

    try {
      const withdrawalRequestsRef = collection(firestore, `users/${user.uid}/withdrawalRequests`);
      const newRequestRef = doc(withdrawalRequestsRef);
      
      const withdrawalData = {
        id: newRequestRef.id,
        userId: user.uid,
        amount: withdrawalAmount,
        requestDate: new Date().toISOString(),
        status: 'pending',
      };

      setDocumentNonBlocking(newRequestRef, withdrawalData);

      toast({
        title: 'Withdrawal Request Submitted',
        description: `Your request for ${withdrawalAmount.toLocaleString()} XAF has been received and is pending approval.`,
      });
      setAmount('');
    } catch (error) {
        console.error("Withdrawal request failed:", error);
        toast({
            variant: "destructive",
            title: "Request Failed",
            description: "An unexpected error occurred. Please try again."
        });
    }
  };

  if (!isClient || isLoading) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
             <Skeleton className="h-20 w-full" />
             <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
        <CardFooter>
            <Skeleton className="h-10 w-32" />
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="font-headline">Withdraw Funds</CardTitle>
          <CardDescription>
            Enter the amount you wish to withdraw from your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isWithdrawalWindowOpen ? (
            <Alert variant="default" className="bg-accent/20 border-accent">
              <AlertCircle className="h-4 w-4 text-accent-foreground" />
              <AlertTitle className="text-accent-foreground font-semibold">
                Withdrawals are currently closed
              </AlertTitle>
              <AlertDescription className="text-accent-foreground/80">
                You can submit withdrawal requests on the {ALLOWED_DAYS.join(', ')} of the month, between {START_HOUR}:00 and {END_HOUR}:00.
              </AlertDescription>
            </Alert>
          ) : (
             <Alert variant="default" className="bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400">
                <Info className="h-4 w-4" />
                <AlertTitle>Withdrawal Window is Open!</AlertTitle>
                <AlertDescription>
                    You have {timeRemaining} to submit your request.
                </AlertDescription>
            </Alert>
          )}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Please Note</AlertTitle>
            <AlertDescription>
              The minimum withdrawal amount is{' '}
              {MINIMUM_WITHDRAWAL.toLocaleString()} XAF. Your current balance is {stats.accountBalance.toLocaleString()} XAF.
            </AlertDescription>
          </Alert>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (XAF)</Label>
            <Input
              id="amount"
              type="number"
              placeholder={`e.g., ${MINIMUM_WITHDRAWAL}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min={MINIMUM_WITHDRAWAL}
              max={stats.accountBalance}
              disabled={!isWithdrawalWindowOpen || isLoading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            type="submit"
            disabled={!isWithdrawalWindowOpen || !amount || isLoading}
          >
            Submit Request
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
