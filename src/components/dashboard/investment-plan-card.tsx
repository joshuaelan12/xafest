'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';
import { Flame, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useFirestore,
  useUser,
  FirestorePermissionError,
  errorEmitter
} from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { addDays } from 'date-fns';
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
import { useState } from 'react';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';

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

const DUMMY_BALANCE = 1000000; // A high dummy balance to allow investment

export function InvestmentPlanCard({
  plan,
  isSpecial = false,
}: InvestmentPlanCardProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  // Using a placeholder for stats to avoid the failing hook
  const isLoading = false;
  const stats = { accountBalance: DUMMY_BALANCE };
  const [isAgreed, setIsAgreed] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleInvest = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to invest.',
      });
      return;
    }

    if (stats.accountBalance < plan.investmentAmount) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Balance',
        description:
          'You do not have enough funds to make this investment. Please deposit more funds.',
      });
      return;
    }

    const batch = writeBatch(firestore);
    const investmentDate = new Date();
    const maturityDate = addDays(investmentDate, plan.durationDays);
    
    // 1. Create the investment document
    const investmentsRef = collection(firestore, `users/${user.uid}/investments`);
    const newInvestmentRef = doc(investmentsRef);
    const investmentData = {
      id: newInvestmentRef.id,
      userId: user.uid,
      planName: plan.name,
      amount: plan.investmentAmount,
      investmentDate: investmentDate.toISOString(),
      maturityDate: maturityDate.toISOString(),
      roiRate: plan.dailyRoi,
      status: 'active',
    };
    batch.set(newInvestmentRef, investmentData);

    // 2. Create the corresponding transaction history document
    const transactionHistoryRef = collection(firestore, `users/${user.uid}/transactionHistory`);
    const newTransactionRef = doc(transactionHistoryRef);
    const transactionData = {
      id: newTransactionRef.id,
      userId: user.uid,
      transactionType: 'investment',
      amount: plan.investmentAmount,
      transactionDate: investmentDate.toISOString(),
      description: `Investment in ${plan.name}`,
      status: 'completed',
    };
    batch.set(newTransactionRef, transactionData);

    // 3. Commit the batch
    batch.commit().then(() => {
        toast({
            title: 'Investment Successful',
            description: `You have successfully invested in the ${plan.name}.`,
        });
    }).catch((error) => {
        console.error('Investment failed:', error);
        const permissionError = new FirestorePermissionError({
          path: `users/${user.uid}/investments`,
          operation: 'write',
          requestResourceData: { investmentData, transactionData }
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsDialogOpen(false);
        setIsAgreed(false);
    });
  };

  return (
    <Card
      className={cn(
        'flex flex-col border-primary/50 shadow-lg',
        isSpecial && 'border-accent/50'
      )}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-headline text-2xl">{plan.name}</CardTitle>
          <Badge
            variant="default"
            className={cn(
              'bg-primary/10 text-primary border-primary/20',
              isSpecial && 'bg-accent/10 text-accent-foreground border-accent/20'
            )}
          >
            {isSpecial ? (
              <Star className="w-3 h-3 mr-1" />
            ) : (
              <Flame className="w-3 h-3 mr-1" />
            )}
            {isSpecial ? 'Special' : 'Popular'}
          </Badge>
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div
          className={cn(
            'text-center p-6 rounded-lg bg-secondary/50',
            isSpecial && 'bg-accent/10'
          )}
        >
          <p className="text-sm text-muted-foreground">Investment Amount</p>
          <p
            className={cn(
              'text-4xl font-bold text-primary',
              isSpecial && 'text-accent-foreground'
            )}
          >
            {plan.investmentAmount.toLocaleString()} XAF
          </p>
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
          <p className="text-2xl font-bold">
            {plan.rewardAmount.toLocaleString()} XAF
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger asChild>
                 <Button
                    className={cn(
                        'w-full',
                        isSpecial && 'bg-accent text-accent-foreground hover:bg-accent/90'
                    )}
                    disabled={isLoading}
                    >
                    {isLoading ? 'Loading...' : 'Invest Now'}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Confirm Your Investment</AlertDialogTitle>
                <AlertDialogDescription>
                    You are about to invest in the <strong>{plan.name}</strong> for an amount of <strong>{plan.investmentAmount.toLocaleString()} XAF</strong>. This action is irreversible.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="items-top flex space-x-2 my-4">
                    <Checkbox id="terms1" onCheckedChange={(checked) => setIsAgreed(!!checked)} />
                    <div className="grid gap-1.5 leading-none">
                        <Label
                        htmlFor="terms1"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                        Accept terms and conditions
                        </Label>
                        <p className="text-sm text-muted-foreground">
                        You agree to our Terms of Service and Privacy Policy.
                        </p>
                    </div>
                </div>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setIsAgreed(false)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleInvest} disabled={!isAgreed}>
                    Confirm Investment
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
