
'use server';

import { analyzeFaqContent } from '@/ai/flows/analyze-faq-content';
import { generateFaqResponse } from '@/ai/flows/generate-faq-response';

export async function runFaqAnalysis(faqContent: string) {
    try {
        if (!faqContent.trim()) {
            throw new Error('FAQ content cannot be empty.');
        }
        const result = await analyzeFaqContent({ faqContent });
        return { success: true, data: result };
    } catch (error) {
        console.error('Error analyzing FAQ content:', error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred during analysis.' };
    }
}

export async function runQuestionGeneration(faqContent: string, question: string) {
    try {
        if (!question.trim()) {
            throw new Error('Question cannot be empty.');
        }
        if (!faqContent.trim()) {
            throw new Error('FAQ content is missing.');
        }
        const result = await generateFaqResponse({ faqContent, question });
        return { success: true, data: result };
    } catch (error) {
        console.error('Error generating FAQ response:', error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred while generating the answer.' };
    }
}
