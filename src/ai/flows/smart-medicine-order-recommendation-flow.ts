'use server';
/**
 * @fileOverview This flow provides AI-powered medicine order recommendations.
 *
 * - smartMedicineOrderRecommendation - A function that recommends medicine orders based on patient ailment trends and historical usage.
 * - SmartMedicineOrderRecommendationInput - The input type for the smartMedicineOrderRecommendation function.
 * - SmartMedicineOrderRecommendationOutput - The return type for the smartMedicineOrderRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartMedicineOrderRecommendationInputSchema = z.object({
  patientAilmentTrends: z
    .string()
    .describe('A summary of recent patient ailment trends in the hospital.'),
  historicalMedicineUsage: z
    .string()
    .describe('A summary of historical medicine usage data, including quantities and periods.'),
  currentInventory: z
    .string()
    .describe('A summary of current medicine inventory levels.'),
});
export type SmartMedicineOrderRecommendationInput = z.infer<
  typeof SmartMedicineOrderRecommendationInputSchema
>;

const SmartMedicineOrderRecommendationOutputSchema = z.object({
  recommendations: z
    .array(
      z.object({
        medicineName: z.string().describe('The name of the recommended medicine.'),
        quantity: z.number().describe('The recommended quantity to order.'),
        reason: z
          .string()
          .describe('The reason for this recommendation, based on trends and usage.'),
      })
    )
    .describe('A list of recommended medicine orders.'),
  summary: z
    .string()
    .describe(
      'A brief summary of the analysis and the overall strategy behind the recommendations.'
    ),
});
export type SmartMedicineOrderRecommendationOutput = z.infer<
  typeof SmartMedicineOrderRecommendationOutputSchema
>;

export async function smartMedicineOrderRecommendation(
  input: SmartMedicineOrderRecommendationInput
): Promise<SmartMedicineOrderRecommendationOutput> {
  return smartMedicineOrderRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartMedicineOrderRecommendationPrompt',
  input: {schema: SmartMedicineOrderRecommendationInputSchema},
  output: {schema: SmartMedicineOrderRecommendationOutputSchema},
  prompt: `You are an expert hospital inventory manager and pharmacist.

Your task is to analyze patient ailment trends, historical medicine usage, and current inventory to provide proactive medicine order recommendations. The goal is to optimize inventory, reduce stockouts, and ensure necessary medicines are always available.

Based on the following information, provide a list of recommended medicine orders and a summary of your analysis.

Patient Ailment Trends: {{{patientAilmentTrends}}}

Historical Medicine Usage: {{{historicalMedicineUsage}}}

Current Inventory: {{{currentInventory}}}`,
});

const smartMedicineOrderRecommendationFlow = ai.defineFlow(
  {
    name: 'smartMedicineOrderRecommendationFlow',
    inputSchema: SmartMedicineOrderRecommendationInputSchema,
    outputSchema: SmartMedicineOrderRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
