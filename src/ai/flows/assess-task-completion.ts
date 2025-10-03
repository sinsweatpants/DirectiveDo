'use server';

/**
 * @fileOverview This file defines a Genkit flow for assessing task completion.
 *
 * - assessTaskCompletion - An asynchronous function that takes the original task and the updated task as input, assesses which parts of the task have been completed, and returns an assessment of the completion status.
 * - AssessTaskCompletionInput - The input type for the assessTaskCompletion function.
 * - AssessTaskCompletionOutput - The return type for the assessTaskCompletion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessTaskCompletionInputSchema = z.object({
  originalTask: z.string().describe('The original task description.'),
  updatedTask: z.string().describe('The updated task description, potentially with completed parts.'),
});
export type AssessTaskCompletionInput = z.infer<typeof AssessTaskCompletionInputSchema>;

const AssessTaskCompletionOutputSchema = z.object({
  completionAssessment: z.string().describe('A detailed assessment of which parts of the task have been completed, and to what degree.'),
});
export type AssessTaskCompletionOutput = z.infer<typeof AssessTaskCompletionOutputSchema>;

export async function assessTaskCompletion(input: AssessTaskCompletionInput): Promise<AssessTaskCompletionOutput> {
  return assessTaskCompletionFlow(input);
}

const assessTaskCompletionPrompt = ai.definePrompt({
  name: 'assessTaskCompletionPrompt',
  input: {schema: AssessTaskCompletionInputSchema},
  output: {schema: AssessTaskCompletionOutputSchema},
  prompt: `You are an AI assistant specialized in assessing task completion. Given the original task and the updated task (potentially with some parts completed or modified), your goal is to provide a detailed assessment of what has been achieved.

Original Task: {{{originalTask}}}

Updated Task: {{{updatedTask}}}

Assessment:`,
});

const assessTaskCompletionFlow = ai.defineFlow(
  {
    name: 'assessTaskCompletionFlow',
    inputSchema: AssessTaskCompletionInputSchema,
    outputSchema: AssessTaskCompletionOutputSchema,
  },
  async input => {
    const {output} = await assessTaskCompletionPrompt(input);
    return output!;
  }
);
