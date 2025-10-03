'use server';
/**
 * @fileOverview This file defines a Genkit flow that takes a free-form directive as input
 * and generates an organized list of to-do tasks.
 *
 * - generateTasksFromDirective - A function that takes a directive and returns a list of tasks.
 * - GenerateTasksInput - The input type for the generateTasksFromDirective function.
 * - GenerateTasksOutput - The return type for the generateTasksFromDirective function.
 */

import {ai} from '@/ai/genkit';
import { GenerateTasksInputSchema, GenerateTasksOutputSchema } from '@/lib/schemas';
import type { GenerateTasksInput, GenerateTasksOutput } from '@/lib/schemas';

export async function generateTasksFromDirective(
  input: GenerateTasksInput
): Promise<GenerateTasksOutput> {
  return generateTasksFromDirectiveFlow(input);
}

const generateTasksPrompt = ai.definePrompt({
  name: 'generateTasksPrompt',
  input: {schema: GenerateTasksInputSchema},
  output: {schema: GenerateTasksOutputSchema},
  prompt: `You are an expert project planning assistant. Your task is to convert the following directive into a detailed action plan in JSON format.
The plan must contain a main title, multiple phases, and each phase must contain a list of subtasks.
Each subtask must have a unique ID, a text description, and a 'completed' status, which should be initially set to false.
The directive is: '{{{directive}}}'`,
});

const generateTasksFromDirectiveFlow = ai.defineFlow(
  {
    name: 'generateTasksFromDirectiveFlow',
    inputSchema: GenerateTasksInputSchema,
    outputSchema: GenerateTasksOutputSchema,
  },
  async input => {
    const {output} = await generateTasksPrompt(input);
    return output!;
  }
);
