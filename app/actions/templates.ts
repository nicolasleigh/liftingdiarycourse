'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import {
  getUserTemplates,
  getTemplateById,
  createTemplateWithData,
  getExerciseCatalog
} from '@/db/queries';
import { z } from 'zod';

// Schema for template creation
const templateWithExercisesSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  exercises: z.array(z.object({
    catalogExerciseId: z.number().int().positive().optional(),
    customName: z.string().optional(),
    notes: z.string().optional(),
    order: z.number().int().default(0),
    sets: z.array(z.object({
      setNumber: z.number().int().positive(),
      targetWeight: z.number().positive().optional(),
      targetReps: z.number().int().positive(),
      targetRpe: z.number().min(1).max(10).optional(),
      notes: z.string().optional(),
      restTime: z.number().int().positive().optional(),
    })),
  })),
});

export async function getTemplates() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const templates = await getUserTemplates(userId);
    return { success: true, data: templates };
  } catch (error) {
    console.error('Error fetching templates:', error);
    return { success: false, error: 'Failed to fetch templates' };
  }
}

export async function getTemplate(id: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const template = await getTemplateById(id, userId);
    if (!template) {
      return { success: false, error: 'Template not found' };
    }
    return { success: true, data: template };
  } catch (error) {
    console.error('Error fetching template:', error);
    return { success: false, error: 'Failed to fetch template' };
  }
}

export async function createTemplate(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const rawData = {
      name: formData.get('name') as string,
      description: formData.get('description') as string || undefined,
      exercises: JSON.parse(formData.get('exercises') as string || '[]'),
    };

    const validatedData = templateWithExercisesSchema.parse(rawData);

    const template = await createTemplateWithData(userId, validatedData);

    revalidatePath('/templates');
    return { success: true, data: template, message: 'Template created successfully' };
  } catch (error) {
    console.error('Error creating template:', error);

    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid data', details: error.issues };
    }

    return { success: false, error: 'Failed to create template' };
  }
}

export async function getExerciseCatalogAction() {
  try {
    const exercises = await getExerciseCatalog();
    return { success: true, data: exercises };
  } catch (error) {
    console.error('Error fetching exercise catalog:', error);
    return { success: false, error: 'Failed to fetch exercise catalog' };
  }
}

export async function getExerciseCatalogByCategoryAction(category: string) {
  try {
    const exercises = await getExerciseCatalog();
    const filtered = exercises.filter(ex => ex.category === category);
    return { success: true, data: filtered };
  } catch (error) {
    console.error('Error fetching exercises by category:', error);
    return { success: false, error: 'Failed to fetch exercises by category' };
  }
}