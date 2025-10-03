import { z } from 'zod';

export const GenerateTasksInputSchema = z.object({
  directive: z.string().describe('A free-form directive to generate tasks from.'),
});
export type GenerateTasksInput = z.infer<typeof GenerateTasksInputSchema>;

export const GenerateTasksOutputSchema = z.object({
  planTitle: z.string().describe('The main title of the generated plan.'),
  phases: z
    .array(
      z.object({
        phaseTitle: z.string().describe('The title of a phase.'),
        subtasks: z
          .array(
            z.object({
              id: z.string().describe('A unique ID for the subtask.'),
              text: z.string().describe('The subtask description.'),
              completed: z
                .boolean()
                .describe('The completion status of the subtask.'),
            })
          )
          .describe('A list of subtasks for the phase.'),
      })
    )
    .describe('An array of phases for the plan.'),
});
export type GenerateTasksOutput = z.infer<typeof GenerateTasksOutputSchema>;

export const GenerateTasksActionSchema = z.object({
  directive: z
    .string()
    .min(10, { message: 'Please provide a more detailed directive.' }),
});
