'use server';

import { smartMedicineOrderRecommendation, SmartMedicineOrderRecommendationInput, SmartMedicineOrderRecommendationOutput } from '@/ai/flows/smart-medicine-order-recommendation-flow';

export async function getSmartOrderRecommendation(
  input: SmartMedicineOrderRecommendationInput
): Promise<{ data: SmartMedicineOrderRecommendationOutput | null; error: string | null }> {
  try {
    const result = await smartMedicineOrderRecommendation(input);
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { data: null, error: `Failed to get recommendation: ${errorMessage}` };
  }
}
