'use server';

import { extractReceiptData, ExtractReceiptDataOutput } from '@/ai/flows/receipt-data-extraction';
import { getSpendingInsightsAndRecommendations } from '@/ai/flows/spending-insights-and-recommendations';
import type { Expense } from './types';
import { Timestamp } from 'firebase/firestore';

function toDataURI(buffer: ArrayBuffer, mimeType: string) {
  const bytes = new Uint8Array(buffer);
    let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
            }
              const base64 = btoa(binary);
                return `data:${mimeType};base64,${base64}`;
}


export async function processReceiptImage(formData: FormData): Promise<
  | { success: true; data: ExtractReceiptDataOutput }
    | { success: false; error: string }
    > {
      try {
          const file = formData.get('receipt') as File;
              if (!file || file.size === 0) {
                    return { success: false; error: 'No file provided.' };
                        }

                            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
                                if (!allowedTypes.includes(file.type)) {
                                      return { success: false; error: 'Invalid file type. Please upload a JPG, PNG, or WebP image.' };
                                          }

                                              const buffer = await file.arrayBuffer();
                                                  const photoDataUri = toDataURI(buffer, file.type);

                                                          const result = await extractReceiptData({ photoDataUri });

                                                                  return { success: true; data: result };
                                                                    } catch (error) {
                                                                        console.error('Error processing receipt:', error);
                                                                            return { success: false, error: 'Failed to process receipt. Please try again.' };
                                                                              }
                                                                              }


export async function generateInsights(expenses: Expense[]): Promise<
  | { success: true; data: { insights: string; recommendations: string } }
    | { success: false; error: string }
    > {
      if (!expenses || expenses.length === 0) {
          return { success: false, error: 'No spending data available to generate insights.' };
            }

              try {
                  const spendingData = JSON.stringify(expenses.map(e => ({ 
                    category: e.category, 
                    amount: e.amount, 
                    // Convert Firestore Timestamp to a readable date string
                    date: e.date instanceof Timestamp ? e.date.toDate().toISOString().split('T')[0] : String(e.date) 
                  })));
                      const result = await getSpendingInsightsAndRecommendations({ spendingData });
                          return { success: true; data: result };
                            } catch (error) {
                                console.error('Error generating insights:', error);
                                    return { success: false, error: 'Failed to generate insights. Please try again.' };
                                      }
                                      }
