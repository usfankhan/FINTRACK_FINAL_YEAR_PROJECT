// Use server directive.
'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing spending insights and recommendations based on user spending habits.
 *
 * - `getSpendingInsightsAndRecommendations` -  A function that orchestrates the process of analyzing spending data and generating personalized recommendations.
 * - `SpendingInsightsAndRecommendationsInput` - The input type for the `getSpendingInsightsAndRecommendations` function.
 * - `SpendingInsightsAndRecommendationsOutput` - The output type for the `getSpendingInsightsAndRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpendingInsightsAndRecommendationsInputSchema = z.object({
  spendingData: z
    .string()
    .describe(
      'A JSON string containing the user spending data, including categories, amounts, and time periods.'
    ),
});
export type SpendingInsightsAndRecommendationsInput = z.infer<
  typeof SpendingInsightsAndRecommendationsInputSchema
>;

const SpendingInsightsAndRecommendationsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'A summary of the user spending habits, highlighting areas where they are overspending or underspending.'
    ),
  recommendations: z
    .string()
    .describe(
      'Personalized recommendations for how the user can save money and improve their budgeting, based on their spending habits.'
    ),
});
export type SpendingInsightsAndRecommendationsOutput = z.infer<
  typeof SpendingInsightsAndRecommendationsOutputSchema
>;

export async function getSpendingInsightsAndRecommendations(
  input: SpendingInsightsAndRecommendationsInput
): Promise<SpendingInsightsAndRecommendationsOutput> {
  return spendingInsightsAndRecommendationsFlow(input);
}

const spendingInsightsAndRecommendationsPrompt = ai.definePrompt({
  name: 'spendingInsightsAndRecommendationsPrompt',
  input: {schema: SpendingInsightsAndRecommendationsInputSchema},
  output: {schema: SpendingInsightsAndRecommendationsOutputSchema},
  prompt: `You are a personal finance advisor. Analyze the user's spending data and provide insights and recommendations on how they can save money.

  Spending Data: {{{spendingData}}}

  Based on this spending data, provide the following:

  1.  A summary of the user's spending habits, highlighting areas where they are overspending or underspending.
  2.  Personalized recommendations for how the user can save money and improve their budgeting. Consider the spending categories and suggest specific actions the user can take.
  `,
});

const spendingInsightsAndRecommendationsFlow = ai.defineFlow(
  {
    name: 'spendingInsightsAndRecommendationsFlow',
    inputSchema: SpendingInsightsAndRecommendationsInputSchema,
    outputSchema: SpendingInsightsAndRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await spendingInsightsAndRecommendationsPrompt(input);
    return output!;
  }
);
