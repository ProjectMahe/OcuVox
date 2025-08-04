'use server';
/**
 * @fileOverview This file defines a Genkit flow for assessing voice pattern risk.
 *
 * It includes:
 * - voicePatternRiskAssessment: The main function to initiate the voice analysis flow.
 * - VoicePatternRiskAssessmentInput: The expected input schema for the flow.
 * - VoicePatternRiskAssessmentOutput: The structure of the output from the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoicePatternRiskAssessmentInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'The audio data URI, which must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Properly escaped quotes.
    ),
});
export type VoicePatternRiskAssessmentInput = z.infer<typeof VoicePatternRiskAssessmentInputSchema>;

const VoicePatternRiskAssessmentOutputSchema = z.object({
  riskLevel: z
    .string()
    .describe('The risk level associated with the voice pattern (e.g., low, medium, high).'),
  feedback: z.string().describe('Feedback and insights based on the voice pattern analysis.'),
});
export type VoicePatternRiskAssessmentOutput = z.infer<typeof VoicePatternRiskAssessmentOutputSchema>;

export async function voicePatternRiskAssessment(
  input: VoicePatternRiskAssessmentInput
): Promise<VoicePatternRiskAssessmentOutput> {
  return voicePatternRiskAssessmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voicePatternRiskAssessmentPrompt',
  input: {schema: VoicePatternRiskAssessmentInputSchema},
  output: {schema: VoicePatternRiskAssessmentOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing voice patterns for potential health risks.

  Analyze the provided audio data and provide a risk assessment.

  Audio Data: {{media url=audioDataUri}}

  Based on the analysis, determine the risk level (low, medium, or high) and provide personalized feedback and insights.

  Ensure the output is structured according to the VoicePatternRiskAssessmentOutputSchema.`, // Added schema reference in instructions.
});

const voicePatternRiskAssessmentFlow = ai.defineFlow(
  {
    name: 'voicePatternRiskAssessmentFlow',
    inputSchema: VoicePatternRiskAssessmentInputSchema,
    outputSchema: VoicePatternRiskAssessmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
