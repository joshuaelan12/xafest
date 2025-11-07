"use client"
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { AlertCircle, Info } from "lucide-react";

const WITHDRAWAL_DAY = 23;
const MINIMUM_WITHDRAWAL = 20000;

export function WithdrawForm() {
    const { toast } = useToast();
    const [amount, setAmount] = useState<number | string>("");
    const [isWithdrawalDay, setIsWithdrawalDay] = useState(false);
    const [today, setToday] = useState(0);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const currentDate = new Date();
        setToday(currentDate.getDate());
        setIsWithdrawalDay(currentDate.getDate() === WITHDRAWAL_DAY);
        setIsClient(true);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const withdrawalAmount = Number(amount);

        if (withdrawalAmount < MINIMUM_WITHDRAWAL) {
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: `Minimum withdrawal amount is ${MINIMUM_WITHDRAWAL.toLocaleString()} XAF.`,
            });
            return;
        }

        toast({
            title: "Withdrawal Request Submitted",
            description: `Your request for ${withdrawalAmount.toLocaleString()} XAF has been received and will be processed shortly.`,
        });
        setAmount("");
    }

    if (!isClient) {
        return (
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle className="font-headline">Withdraw Funds</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-24 w-full bg-muted animate-pulse rounded-md" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="max-w-2xl">
             <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle className="font-headline">Withdraw Funds</CardTitle>
                    <CardDescription>Enter the amount you wish to withdraw from your account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!isWithdrawalDay && (
                        <Alert variant="default" className="bg-accent/20 border-accent">
                            <AlertCircle className="h-4 w-4 text-accent-foreground" />
                            <AlertTitle className="text-accent-foreground font-semibold">Withdrawals are currently closed</AlertTitle>
                            <AlertDescription className="text-accent-foreground/80">
                                You can only submit withdrawal requests on the {WITHDRAWAL_DAY}rd of the month. Today is the {today}th.
                            </AlertDescription>
                        </Alert>
                    )}
                     <Alert>
                        <Info className="h-4 w-4" />
                        <AlertTitle>Please Note</AlertTitle>
                        <AlertDescription>
                            The minimum withdrawal amount is {MINIMUM_WITHDRAWAL.toLocaleString()} XAF.
                        </AlertDescription>
                    </Alert>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (XAF)</Label>
                        <Input 
                            id="amount" 
                            type="number" 
                            placeholder="e.g., 25000"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            min="1" 
                            disabled={!isWithdrawalDay} 
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={!isWithdrawalDay || !amount}>Submit Request</Button>
                </CardFooter>
            </form>
        </Card>
    );
}
