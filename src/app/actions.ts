'use server';

import {
  generateTasksFromDirective,
  GenerateTasksInput,
} from '@/ai/flows/generate-tasks-from-directive';
import {
  assessTaskCompletion,
  AssessTaskCompletionInput,
} from '@/ai/flows/assess-task-completion';
import { z } from 'zod';

const GenerateTasksActionSchema = z.object({
  directive: z
    .string()
    .min(10, { message: 'Please provide a more detailed directive.' }),
});

export async function handleGenerateTasks(
  directive: string
): Promise<{ tasks?: string[]; error?: string }> {
  const validation = GenerateTasksActionSchema.safeParse({ directive });
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  try {
    const result = await generateTasksFromDirective(validation.data);
    return { tasks: result.tasks };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate tasks. Please try again later.' };
  }
}

export async function handleAssessTask(
  originalTask: string,
  updatedTask: string
): Promise<{ assessment?: string; error?: string }> {
  if (originalTask.trim() === updatedTask.trim()) {
    return { assessment: 'No changes detected in the task.' };
  }

  try {
    const result = await assessTaskCompletion({
      originalTask,
      updatedTask,
    });
    return { assessment: result.completionAssessment };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to assess task changes. Please try again later.' };
  }
}
