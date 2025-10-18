'use server';

/**
 * @fileOverview Investment recommendation AI agent.
 *
 * - investmentRecommendation - A function that handles the investment recommendation process.
 * - InvestmentRecommendationInput - The input type for the investmentRecommendation function.
 * - InvestmentRecommendationOutput - The return type for the investmentRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InvestmentRecommendationInputSchema = z.object({
  financialGoals: z
    .string()
    .describe('The financial goals of the user (e.g., retirement, buying a home, etc.).'),
  investmentAmount: z
    .number()
    .describe('The amount of money the user is willing to invest.'),
});
export type InvestmentRecommendationInput = z.infer<
  typeof InvestmentRecommendationInputSchema
>;

const InvestmentRecommendationOutputSchema = z.object({
  recommendation: z
    .string()
    .describe('The investment recommendation based on the user input.'),
});
export type InvestmentRecommendationOutput = z.infer<
  typeof InvestmentRecommendationOutputSchema
>;

export async function investmentRecommendation(
  input: InvestmentRecommendationInput
): Promise<InvestmentRecommendationOutput> {
  return investmentRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'investmentRecommendationPrompt',
  input: {schema: InvestmentRecommendationInputSchema},
  output: {schema: InvestmentRecommendationOutputSchema},
  prompt: `You are an expert financial advisor. Based on the user's financial goals and investment amount, provide an investment recommendation.

Financial Goals: {{{financialGoals}}}
Investment Amount: {{{investmentAmount}}}

Recommendation:`,
});

const investmentRecommendationFlow = ai.defineFlow(
  {
    name: 'investmentRecommendationFlow',
    inputSchema: InvestmentRecommendationInputSchema,
    outputSchema: InvestmentRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
