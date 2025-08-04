// src/ai/flows/eye-movement-risk-analysis.ts
'use server';

/**
 * @fileOverview Analyzes simulated eye movement data to generate a risk score and personalized feedback.
 *
 * - analyzeEyeMovementRisk - A function that analyzes eye movement data and returns a risk assessment.
 * - EyeMovementRiskInput - The input type for the analyzeEyeMovementRisk function.
 * - EyeMovementRiskOutput - The return type for the analyzeEyeMovementRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EyeMovementRiskInputSchema = z.object({
  attentionSpan: z
    .number()
    .describe('A numerical value representing the attention span of the user.'),
  blinkFrequency: z
    .number()
    .describe('A numerical value representing the blink frequency of the user.'),
});
export type EyeMovementRiskInput = z.infer<typeof EyeMovementRiskInputSchema>;

const EyeMovementRiskOutputSchema = z.object({
  riskScore: z
    .number()
    .describe('A numerical value representing the risk score associated with the eye movement data.'),
  feedback: z.string().describe('Personalized feedback based on the eye movement analysis.'),
});
export type EyeMovementRiskOutput = z.infer<typeof EyeMovementRiskOutputSchema>;

export async function analyzeEyeMovementRisk(
  input: EyeMovementRiskInput
): Promise<EyeMovementRiskOutput> {
  return analyzeEyeMovementRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'eyeMovementRiskPrompt',
  input: {schema: EyeMovementRiskInputSchema},
  output: {schema: EyeMovementRiskOutputSchema},
  prompt: `You are an AI-powered health assistant specializing in eye movement analysis.

You will receive attention span and blink frequency data and generate a risk score and personalized feedback.

Use the following information to assess the risk and provide feedback:

Attention Span: {{{attentionSpan}}}
Blink Frequency: {{{blinkFrequency}}}

Instructions:
1. Calculate the risk score based on the attention span and blink frequency. Lower attention span and very high or low blink frequency indicate higher risk.
2. Provide personalized feedback based on the risk score, suggesting potential lifestyle adjustments or professional consultation.
3. Adhere to the schema to correctly populate the feedback and risk score.
`,
});

const analyzeEyeMovementRiskFlow = ai.defineFlow(
  {
    name: 'analyzeEyeMovementRiskFlow',
    inputSchema: EyeMovementRiskInputSchema,
    outputSchema: EyeMovementRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
