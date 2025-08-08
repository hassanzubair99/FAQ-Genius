'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating FAQ responses.
 *
 * - generateFaqResponse - A function that generates a concise, friendly, and professional answer to a question based on the provided FAQ content.
 * - GenerateFaqResponseInput - The input type for the generateFaqResponse function.
 * - GenerateFaqResponseOutput - The return type for the generateFaqResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFaqResponseInputSchema = z.object({
  faqContent: z
    .string()
    .describe('The FAQ content to use for generating responses.'),
  question: z.string().describe('The question to answer.'),
});
export type GenerateFaqResponseInput = z.infer<typeof GenerateFaqResponseInputSchema>;

const GenerateFaqResponseOutputSchema = z.object({
  answer: z.string().describe('The generated answer to the question.'),
});
export type GenerateFaqResponseOutput = z.infer<typeof GenerateFaqResponseOutputSchema>;

export async function generateFaqResponse(input: GenerateFaqResponseInput): Promise<GenerateFaqResponseOutput> {
  return generateFaqResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFaqResponsePrompt',
  input: {schema: GenerateFaqResponseInputSchema},
  output: {schema: GenerateFaqResponseOutputSchema},
  prompt: `You are an AI assistant. Your job is to answer visitor questions in a friendly, professional, and concise way.

  If a question is related to the business, use only accurate and relevant information from the FAQ below:
  {{faqContent}}

  If the question is not related to the business, politely guide the user back to relevant topics.
  Keep answers under 3 sentences unless the user asks for more details. Always be polite and clear.

  Question: {{question}}`,
});

const generateFaqResponseFlow = ai.defineFlow(
  {
    name: 'generateFaqResponseFlow',
    inputSchema: GenerateFaqResponseInputSchema,
    outputSchema: GenerateFaqResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
