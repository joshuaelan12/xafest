"use client"
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Info } from "lucide-react";

const MINIMUM_DEPOSIT = 4500;

export function DepositForm() {
    const { toast } = useToast();
    const [amount, setAmount] = useState<number | string>("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const depositAmount = Number(amount);

        if (depositAmount < MINIMUM_DEPOSIT) {
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: `Minimum deposit amount is ${MINIMUM_DEPOSIT.toLocaleString()} XAF.`,
            });
            return;
        }

        toast({
            title: "Deposit Successful",
            description: `Your deposit of ${depositAmount.toLocaleString()} XAF has been received.`,
        });
        setAmount("");
    }

    return (
        <Card className="max-w-2xl">
             <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle className="font-headline">Deposit Funds</CardTitle>
                    <CardDescription>Enter the amount you wish to add to your balance.</CardDescription>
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
                    <Button type="submit" disabled={!amount}>Submit Deposit</Button>
                </CardFooter>
            </form>
        </Card>
    );
}
