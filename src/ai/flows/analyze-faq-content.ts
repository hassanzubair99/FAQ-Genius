'use server';

/**
 * @fileOverview This flow analyzes FAQ content to identify key topics and potential questions.
 *
 * - analyzeFaqContent - Analyzes FAQ content and returns key topics and potential questions.
 * - AnalyzeFaqContentInput - The input type for the analyzeFaqContent function.
 * - AnalyzeFaqContentOutput - The return type for the analyzeFaqContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeFaqContentInputSchema = z.object({
  faqContent: z
    .string()
    .describe('The FAQ content to analyze.'),
});
export type AnalyzeFaqContentInput = z.infer<typeof AnalyzeFaqContentInputSchema>;

const AnalyzeFaqContentOutputSchema = z.object({
  keyTopics: z
    .string()
    .describe('A comma-separated list of key topics covered in the FAQ content.'),
  potentialQuestions: z
    .string()
    .describe('A comma-separated list of potential questions that the FAQ content answers.'),
});
export type AnalyzeFaqContentOutput = z.infer<typeof AnalyzeFaqContentOutputSchema>;

export async function analyzeFaqContent(input: AnalyzeFaqContentInput): Promise<AnalyzeFaqContentOutput> {
  return analyzeFaqContentFlow(input);
}

const analyzeFaqContentPrompt = ai.definePrompt({
  name: 'analyzeFaqContentPrompt',
  input: {schema: AnalyzeFaqContentInputSchema},
  output: {schema: AnalyzeFaqContentOutputSchema},
  prompt: `You are an expert at analyzing FAQ content.

  Your task is to identify the key topics covered in the FAQ content and generate a list of potential questions that the FAQ content answers.

  FAQ Content: {{{faqContent}}}

  Key Topics (comma-separated):
  Potential Questions (comma-separated):`,
});

const analyzeFaqContentFlow = ai.defineFlow(
  {
    name: 'analyzeFaqContentFlow',
    inputSchema: AnalyzeFaqContentInputSchema,
    outputSchema: AnalyzeFaqContentOutputSchema,
  },
  async input => {
    const {output} = await analyzeFaqContentPrompt(input);
    return output!;
  }
);
