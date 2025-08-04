'use server';

/**
 * @fileOverview This file defines a Genkit flow for calculating combined health risk
 * by integrating mocked eye movement and voice analysis results.
 *
 * - calculateCombinedHealthRisk - A function that calculates the combined health risk.
 * - CombinedHealthRiskInput - The input type for the calculateCombinedHealthRisk function.
 * - CombinedHealthRiskOutput - The return type for the calculateCombinedHealthRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CombinedHealthRiskInputSchema = z.object({
  eyeMovementRisk: z.number().describe('The risk score from the eye movement analysis (0-100).'),
  voiceAnalysisRisk: z.number().describe('The risk score from the voice analysis (0-100).'),
});
export type CombinedHealthRiskInput = z.infer<typeof CombinedHealthRiskInputSchema>;

const CombinedHealthRiskOutputSchema = z.object({
  overallRisk: z
    .number()
    .describe('The combined health risk score, calculated from eye and voice analysis (0-100).'),
  recommendations: z.string().describe('Personalized health recommendations based on the combined risk score.'),
});
export type CombinedHealthRiskOutput = z.infer<typeof CombinedHealthRiskOutputSchema>;

export async function calculateCombinedHealthRisk(
  input: CombinedHealthRiskInput
): Promise<CombinedHealthRiskOutput> {
  return combinedHealthRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'combinedHealthRiskPrompt',
  input: {schema: CombinedHealthRiskInputSchema},
  output: {schema: CombinedHealthRiskOutputSchema},
  prompt: `You are a health analysis expert. You will receive risk scores from eye movement analysis and voice analysis.
  Calculate the overall health risk as a weighted average of the two scores (eye movement risk: {{{eyeMovementRisk}}}, voice analysis risk: {{{voiceAnalysisRisk}}}).

  Provide personalized health recommendations based on the calculated overall risk.
  If overall risk is low, recommend maintaining current healthy habits.
  If overall risk is moderate, suggest specific lifestyle changes to improve health.
  If overall risk is high, advise consulting with a healthcare professional.

  Ensure that the overallRisk is a number between 0 and 100.
  `,
});

const combinedHealthRiskFlow = ai.defineFlow(
  {
    name: 'combinedHealthRiskFlow',
    inputSchema: CombinedHealthRiskInputSchema,
    outputSchema: CombinedHealthRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
