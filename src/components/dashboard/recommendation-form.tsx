"use client";

import { useFormState, useFormStatus } from "react-dom";
import { getRecommendation, FormState } from "@/app/dashboard/recommendation/actions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Bot, Lightbulb, LoaderCircle, Terminal } from "lucide-react";

const initialState: FormState = {
  recommendation: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          Getting Recommendation...
        </>
      ) : (
        <>
         <Lightbulb className="mr-2 h-4 w-4" />
          Get Recommendation
        </>
      )}
    </Button>
  );
}

export function RecommendationForm() {
  const [state, formAction] = useFormState(getRecommendation, initialState);

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card>
        <form action={formAction}>
          <CardHeader>
            <CardTitle className="font-headline">Your Details</CardTitle>
            <CardDescription>
              Provide some information to help our AI tailor its advice.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="financialGoals">Financial Goals</Label>
              <Textarea
                id="financialGoals"
                name="financialGoals"
                placeholder="e.g., Save for retirement in 20 years, buy a house in 5 years, generate passive income."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="investmentAmount">Investment Amount (XAF)</Label>
              <Input
                id="investmentAmount"
                name="investmentAmount"
                type="number"
                placeholder="500000"
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Bot /> AI Recommendation
          </CardTitle>
          <CardDescription>
            Our AI's suggestion will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {state.error && (
            <Alert variant="destructive">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
          {state.recommendation ? (
            <div className="prose prose-sm dark:prose-invert max-w-none p-4 bg-secondary rounded-lg">
                <p>{state.recommendation}</p>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                Your recommendation is pending...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
