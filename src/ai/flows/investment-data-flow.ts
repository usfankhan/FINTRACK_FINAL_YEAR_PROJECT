'use server';
/**
 * @fileOverview A flow for fetching real-time investment data.
 *
 * - getInvestmentData - A function that fetches live financial data for stocks, gold, and savings rates.
 * - InvestmentDataInput - The input type for the getInvestmentData function.
 * - InvestmentDataOutput - The return type for the getInvestmentData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Mock functions to simulate fetching real-time data
async function fetchStockPrice(ticker: string): Promise<number> {
  // Return a random value for demonstration
  return Math.random() * 5000;
}

async function fetchGoldPrice(currency: string): Promise<number> {
    // Realistic price for 24K Gold per gram in INR
    return 7250.55;
}

async function fetchSavingsRate(country: string): Promise<number> {
    // Average savings account interest rate in India
    return 3.0;
}


const getStockPriceTool = ai.defineTool(
  {
    name: 'getStockPrice',
    description: 'Returns the current market value of a stock for a given ticker symbol.',
    inputSchema: z.object({
      ticker: z.string().describe('The ticker symbol of the stock (e.g., GOOGL, WAAREEENER).'),
    }),
    outputSchema: z.number(),
  },
  async ({ ticker }) => await fetchStockPrice(ticker)
);

const getGoldPriceTool = ai.defineTool(
  {
    name: 'getGoldPrice',
    description: 'Returns the current market price of gold per gram.',
    inputSchema: z.object({
        currency: z.string().describe('The currency to get the price in (e.g., INR).'),
    }),
    outputSchema: z.number(),
  },
  async ({ currency }) => await fetchGoldPrice(currency)
);

const getSavingsRateTool = ai.defineTool(
  {
    name: 'getSavingsAccountRate',
    description: 'Returns the average interest rate for a savings account in a given country.',
    inputSchema: z.object({
        country: z.string().describe('The country to get the savings rate for (e.g., India).'),
    }),
    outputSchema: z.number(),
  },
  async ({ country }) => await fetchSavingsRate(country)
);

const InvestmentDataInputSchema = z.object({
  ticker: z.string().describe('The ticker symbol for the stock.'),
});
export type InvestmentDataInput = z.infer<typeof InvestmentDataInputSchema>;


const InvestmentDataOutputSchema = z.object({
  stock: z.object({
    name: z.string(),
    price: z.number(),
    estimatedAnnualReturn: z.number().describe('An estimated annual return percentage for the stock, typically between 8 and 30%.'),
    pros: z.string(),
    cons: z.string(),
  }),
  gold: z.object({
    name: z.string(),
    price: z.number(),
    estimatedAnnualReturn: z.number().describe('An estimated annual return percentage for gold, typically between 8 and 12%.'),
    pros: z.string(),
    cons: z.string(),
  }),
  savings: z.object({
    name: z.string(),
    rate: z.number(),
    pros: z.string(),
    cons: z.string(),
  }),
});
export type InvestmentDataOutput = z.infer<typeof InvestmentDataOutputSchema>;

export async function getInvestmentData(input: InvestmentDataInput): Promise<InvestmentDataOutput> {
  return investmentDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'investmentDataPrompt',
  input: { schema: InvestmentDataInputSchema },
  output: { schema: InvestmentDataOutputSchema },
  tools: [getStockPriceTool, getGoldPriceTool, getSavingsRateTool],
  prompt: `You are a financial data assistant.
    Your task is to fetch the current prices and rates for the following investments in India (currency INR):
    1. The stock with the ticker "{{ticker}}".
    2. The price of gold.
    3. The interest rate for a standard savings account.

    For each item, also provide a brief, one-line summary of its pros and cons as an investment.
    Also provide an estimated annual return percentage for the stock and for gold.
    Use the available tools to get the latest data.
    Structure the output as requested. The stock name should be "{{ticker}} Stock", the gold name "Gold Investment (per gram)", and savings name "Savings Account".`,
});

const investmentDataFlow = ai.defineFlow(
  {
    name: 'investmentDataFlow',
    inputSchema: InvestmentDataInputSchema,
    outputSchema: InvestmentDataOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
