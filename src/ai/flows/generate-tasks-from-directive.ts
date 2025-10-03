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
import {z} from 'genkit';

const GenerateTasksInputSchema = z.object({
  directive: z.string().describe('A free-form directive to generate tasks from.'),
});
export type GenerateTasksInput = z.infer<typeof GenerateTasksInputSchema>;

const GenerateTasksOutputSchema = z.object({
  tasks: z
    .array(z.string())
    .describe('An array of organized to-do tasks generated from the directive.'),
});
export type GenerateTasksOutput = z.infer<typeof GenerateTasksOutputSchema>;

export async function generateTasksFromDirective(
  input: GenerateTasksInput
): Promise<GenerateTasksOutput> {
  return generateTasksFromDirectiveFlow(input);
}

const generateTasksPrompt = ai.definePrompt({
  name: 'generateTasksPrompt',
  input: {schema: GenerateTasksInputSchema},
  output: {schema: GenerateTasksOutputSchema},
  prompt: `You are a task management expert. Your job is to take a user's free-form directive and turn it into a list of actionable tasks.

Directive: {{{directive}}}

Tasks:`,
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
