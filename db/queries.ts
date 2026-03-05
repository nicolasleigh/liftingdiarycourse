import { db } from './index';
import { workouts, exercises, sets, exerciseCatalog, workoutTemplates, templateExercises, templateSets } from './schema';
import { eq, desc, asc, and, isNotNull, sql, Column } from 'drizzle-orm';
import type { InsertWorkout } from './schema';

// Helper function for case-insensitive like (SQL ILIKE)
// Note: Drizzle doesn't have built-in ILIKE for PostgreSQL, we'll use sql template
function ilike(column: Column, value: string) {
  return sql`${column} ILIKE ${value}`;
}

// Exercise Catalog Queries
export async function getExerciseCatalog() {
  return await db.select().from(exerciseCatalog).orderBy(asc(exerciseCatalog.name));
}

export async function getExerciseCatalogByCategory(category: string) {
  return await db.select().from(exerciseCatalog).where(eq(exerciseCatalog.category, category)).orderBy(asc(exerciseCatalog.name));
}

export async function searchExerciseCatalog(query: string) {
  return await db.select().from(exerciseCatalog).where(ilike(exerciseCatalog.name, `%${query}%`)).orderBy(asc(exerciseCatalog.name));
}

// Workout Queries
export async function getUserWorkouts(userId: string, limit?: number) {
  return await db.query.workouts.findMany({
    where: eq(workouts.userId, userId),
    with: {
      exercises: {
        with: {
          catalogExercise: true,
          sets: {
            orderBy: asc(sets.setNumber),
          },
        },
        orderBy: asc(exercises.order),
      },
    },
    orderBy: desc(workouts.workoutDate),
    limit: limit || 20,
  });
}

export async function getWorkoutById(id: number, userId: string) {
  return await db.query.workouts.findFirst({
    where: and(eq(workouts.id, id), eq(workouts.userId, userId)),
    with: {
      exercises: {
        with: {
          catalogExercise: true,
          sets: {
            orderBy: asc(sets.setNumber),
          },
        },
        orderBy: asc(exercises.order),
      },
    },
  });
}

export async function createWorkoutWithData(userId: string, data: {
  name?: string;
  notes?: string;
  workoutDate: Date;
  duration?: number;
  exercises: Array<{
    catalogExerciseId?: number;
    customName?: string;
    notes?: string;
    order?: number;
    sets: Array<{
      setNumber: number;
      weight?: string | number;
      reps: number;
      rpe?: string | number;
      notes?: string;
      restTime?: number;
      completed?: boolean;
    }>;
  }>;
}) {
  return await db.transaction(async (tx) => {
    // Create workout
    const [workout] = await tx.insert(workouts).values({
      userId,
      name: data.name,
      notes: data.notes,
      workoutDate: data.workoutDate,
      duration: data.duration,
    }).returning();

    // Create exercises and sets
    for (const exerciseData of data.exercises) {
      const [exercise] = await tx.insert(exercises).values({
        workoutId: workout.id,
        catalogExerciseId: exerciseData.catalogExerciseId,
        customName: exerciseData.customName,
        notes: exerciseData.notes,
        order: exerciseData.order || 0,
      }).returning();

      for (const setData of exerciseData.sets) {
        await tx.insert(sets).values({
          exerciseId: exercise.id,
          setNumber: setData.setNumber,
          weight: setData.weight ? String(setData.weight) : null,
          reps: setData.reps,
          rpe: setData.rpe ? String(setData.rpe) : null,
          notes: setData.notes,
          restTime: setData.restTime,
          completed: setData.completed ?? true,
        });
      }
    }

    return workout;
  });
}

export async function updateWorkout(id: number, userId: string, data: Partial<InsertWorkout>) {
  const [workout] = await db.update(workouts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)))
    .returning();
  return workout;
}

export async function deleteWorkout(id: number, userId: string) {
  const [workout] = await db.delete(workouts)
    .where(and(eq(workouts.id, id), eq(workouts.userId, userId)))
    .returning();
  return workout;
}

// Template Queries
export async function getUserTemplates(userId: string) {
  return await db.query.workoutTemplates.findMany({
    where: eq(workoutTemplates.userId, userId),
    with: {
      templateExercises: {
        with: {
          catalogExercise: true,
          templateSets: {
            orderBy: asc(templateSets.setNumber),
          },
        },
        orderBy: asc(templateExercises.order),
      },
    },
    orderBy: asc(workoutTemplates.name),
  });
}

export async function getTemplateById(id: number, userId: string) {
  return await db.query.workoutTemplates.findFirst({
    where: and(eq(workoutTemplates.id, id), eq(workoutTemplates.userId, userId)),
    with: {
      templateExercises: {
        with: {
          catalogExercise: true,
          templateSets: {
            orderBy: asc(templateSets.setNumber),
          },
        },
        orderBy: asc(templateExercises.order),
      },
    },
  });
}

export async function createTemplateWithData(userId: string, data: {
  name: string;
  description?: string;
  exercises: Array<{
    catalogExerciseId?: number;
    customName?: string;
    notes?: string;
    order?: number;
    sets: Array<{
      setNumber: number;
      targetWeight?: string | number;
      targetReps: number;
      targetRpe?: string | number;
      notes?: string;
      restTime?: number;
    }>;
  }>;
}) {
  return await db.transaction(async (tx) => {
    // Create template
    const [template] = await tx.insert(workoutTemplates).values({
      userId,
      name: data.name,
      description: data.description,
    }).returning();

    // Create template exercises and sets
    for (const exerciseData of data.exercises) {
      const [templateExercise] = await tx.insert(templateExercises).values({
        templateId: template.id,
        catalogExerciseId: exerciseData.catalogExerciseId,
        customName: exerciseData.customName,
        notes: exerciseData.notes,
        order: exerciseData.order || 0,
      }).returning();

      for (const setData of exerciseData.sets) {
        await tx.insert(templateSets).values({
          templateExerciseId: templateExercise.id,
          setNumber: setData.setNumber,
          targetWeight: setData.targetWeight ? String(setData.targetWeight) : null,
          targetReps: setData.targetReps,
          targetRpe: setData.targetRpe ? String(setData.targetRpe) : null,
          notes: setData.notes,
          restTime: setData.restTime,
        });
      }
    }

    return template;
  });
}

export async function createWorkoutFromTemplate(userId: string, templateId: number, workoutDate: Date) {
  const template = await getTemplateById(templateId, userId);
  if (!template) {
    throw new Error('Template not found');
  }

  return await db.transaction(async (tx) => {
    // Create workout
    const [workout] = await tx.insert(workouts).values({
      userId,
      name: template.name,
      notes: `Created from template: ${template.name}`,
      workoutDate,
    }).returning();

    // Create exercises from template exercises
    for (const templateExercise of template.templateExercises) {
      const [exercise] = await tx.insert(exercises).values({
        workoutId: workout.id,
        catalogExerciseId: templateExercise.catalogExerciseId,
        customName: templateExercise.customName,
        notes: templateExercise.notes,
        order: templateExercise.order,
      }).returning();

      // Create sets from template sets
      for (const templateSet of templateExercise.templateSets) {
        await tx.insert(sets).values({
          exerciseId: exercise.id,
          setNumber: templateSet.setNumber,
          weight: templateSet.targetWeight,
          reps: templateSet.targetReps,
          rpe: templateSet.targetRpe,
          notes: templateSet.notes,
          restTime: templateSet.restTime,
          completed: false, // Sets start as not completed
        });
      }
    }

    return workout;
  });
}

// Analytics Queries (future extensions)
export async function getUserExerciseHistory(userId: string, exerciseCatalogId: number) {
  // Get all sets for a specific exercise across all workouts
  const results = await db.select({
    workoutDate: workouts.workoutDate,
    weight: sets.weight,
    reps: sets.reps,
    rpe: sets.rpe,
  })
    .from(sets)
    .innerJoin(exercises, eq(sets.exerciseId, exercises.id))
    .innerJoin(workouts, eq(exercises.workoutId, workouts.id))
    .where(
      and(
        eq(workouts.userId, userId),
        eq(exercises.catalogExerciseId, exerciseCatalogId),
        isNotNull(sets.weight)
      )
    )
    .orderBy(asc(workouts.workoutDate));

  return results;
}

export async function getUserRecentPersonalRecords(userId: string, limit = 5) {
  // Simple PR tracking - most recent heaviest weight for each exercise
  const results = await db.select({
    exerciseName: exerciseCatalog.name,
    weight: sets.weight,
    reps: sets.reps,
    workoutDate: workouts.workoutDate,
  })
    .from(sets)
    .innerJoin(exercises, eq(sets.exerciseId, exercises.id))
    .innerJoin(workouts, eq(exercises.workoutId, workouts.id))
    .innerJoin(exerciseCatalog, eq(exercises.catalogExerciseId, exerciseCatalog.id))
    .where(
      and(
        eq(workouts.userId, userId),
        isNotNull(sets.weight)
      )
    )
    .orderBy(desc(sets.weight), desc(workouts.workoutDate))
    .limit(limit);

  return results;
}

