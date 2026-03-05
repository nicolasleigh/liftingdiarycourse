'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import {
  getUserWorkouts,
  getWorkoutById,
  createWorkoutWithData,
  updateWorkout,
  deleteWorkout,
  createWorkoutFromTemplate
} from '@/db/queries';
import { workoutWithExercisesSchema } from '@/db/schema';
import { z } from 'zod';

export async function getWorkouts() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const workouts = await getUserWorkouts(userId);
    return { success: true, data: workouts };
  } catch (error) {
    console.error('Error fetching workouts:', error);
    return { success: false, error: 'Failed to fetch workouts' };
  }
}

export async function getWorkout(id: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const workout = await getWorkoutById(id, userId);
    if (!workout) {
      return { success: false, error: 'Workout not found' };
    }
    return { success: true, data: workout };
  } catch (error) {
    console.error('Error fetching workout:', error);
    return { success: false, error: 'Failed to fetch workout' };
  }
}

export async function createWorkout(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    // Parse form data - in a real app, you'd have a more robust form parsing
    const rawData = {
      name: formData.get('name') as string || undefined,
      notes: formData.get('notes') as string || undefined,
      workoutDate: new Date(formData.get('workoutDate') as string),
      duration: formData.get('duration') ? parseInt(formData.get('duration') as string) : undefined,
      exercises: JSON.parse(formData.get('exercises') as string || '[]'),
    };

    // Validate with Zod schema
    const validatedData = workoutWithExercisesSchema.parse(rawData);

    const workout = await createWorkoutWithData(userId, {
      ...validatedData,
      workoutDate: validatedData.workoutDate instanceof Date
        ? validatedData.workoutDate
        : new Date(validatedData.workoutDate),
    });

    revalidatePath('/workouts');
    return { success: true, data: workout, message: 'Workout created successfully' };
  } catch (error) {
    console.error('Error creating workout:', error);

    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid data', details: error.issues };
    }

    return { success: false, error: 'Failed to create workout' };
  }
}

export async function updateWorkoutAction(id: number, formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const updates: any = {};

    if (formData.has('name')) updates.name = formData.get('name') as string;
    if (formData.has('notes')) updates.notes = formData.get('notes') as string;
    if (formData.has('workoutDate')) updates.workoutDate = new Date(formData.get('workoutDate') as string);
    if (formData.has('duration')) updates.duration = parseInt(formData.get('duration') as string);

    const workout = await updateWorkout(id, userId, updates);

    if (!workout) {
      return { success: false, error: 'Workout not found' };
    }

    revalidatePath('/workouts');
    revalidatePath(`/workouts/${id}`);
    return { success: true, data: workout, message: 'Workout updated successfully' };
  } catch (error) {
    console.error('Error updating workout:', error);
    return { success: false, error: 'Failed to update workout' };
  }
}

export async function deleteWorkoutAction(id: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const workout = await deleteWorkout(id, userId);

    if (!workout) {
      return { success: false, error: 'Workout not found' };
    }

    revalidatePath('/workouts');
    return { success: true, message: 'Workout deleted successfully' };
  } catch (error) {
    console.error('Error deleting workout:', error);
    return { success: false, error: 'Failed to delete workout' };
  }
}

export async function createWorkoutFromTemplateAction(templateId: number, workoutDate: Date) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  try {
    const workout = await createWorkoutFromTemplate(userId, templateId, workoutDate);

    revalidatePath('/workouts');
    return { success: true, data: workout, message: 'Workout created from template successfully' };
  } catch (error) {
    console.error('Error creating workout from template:', error);
    return { success: false, error: 'Failed to create workout from template' };
  }
}