'use server';

import { generateTasksFromDirective } from '@/ai/flows/generate-tasks-from-directive';
import {
  assessTaskCompletion,
} from '@/ai/flows/assess-task-completion';
import { GenerateTasksActionSchema, type GenerateTasksOutput } from '@/lib/schemas';

export async function handleGenerateTasks(
  directive: string
): Promise<{ plan?: GenerateTasksOutput; error?: string }> {
  const validation = GenerateTasksActionSchema.safeParse({ directive });
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  try {
    const result = await generateTasksFromDirective(validation.data);
    return { plan: result };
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
