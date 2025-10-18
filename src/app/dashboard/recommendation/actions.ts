"use server";

import { investmentRecommendation } from "@/ai/flows/investment-recommendation";

export type FormState = {
  recommendation: string | null;
  error: string | null;
};

export async function getRecommendation(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const financialGoals = formData.get("financialGoals") as string;
  const investmentAmount = Number(formData.get("investmentAmount"));

  if (!financialGoals || !investmentAmount) {
    return { recommendation: null, error: "Please fill out all fields." };
  }

  try {
    const result = await investmentRecommendation({
      financialGoals,
      investmentAmount,
    });
    return { recommendation: result.recommendation, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
    return { recommendation: null, error: `Failed to get recommendation: ${errorMessage}` };
  }
}
