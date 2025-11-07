"use client"
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { AlertCircle } from "lucide-react";

const WITHDRAWAL_DAY = 25;

export function WithdrawForm() {
    const { toast } = useToast();
    const [isWithdrawalDay, setIsWithdrawalDay] = useState(false);
    const [today, setToday] = useState(0);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const currentDate = new Date();
        setToday(currentDate.getDate());
        setIsWithdrawalDay(currentDate.getDate() === WITHDRAWAL_DAY);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast({
            title: "Withdrawal Request Submitted",
            description: "Your request has been received and will be processed shortly.",
        });
    }

    if (!isClient) {
        return null;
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
                                You can only submit withdrawal requests on the {WITHDRAWAL_DAY}th of the month. Today is the {today}th.
                            </AlertDescription>
                        </Alert>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (XAF)</Label>
                        <Input id="amount" type="number" placeholder="50000" min="1" disabled={!isWithdrawalDay} />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={!isWithdrawalDay}>Submit Request</Button>
                </CardFooter>
            </form>
        </Card>
    );
}
