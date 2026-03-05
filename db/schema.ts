import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  decimal,
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

// Exercise Catalog - Predefined exercises
export const exerciseCatalog = pgTable('exercise_catalog', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  category: text('category').notNull(), // e.g., 'chest', 'back', 'legs', 'shoulders', 'arms', 'core'
  description: text('description'),
  equipment: text('equipment'), // e.g., 'barbell', 'dumbbell', 'machine', 'bodyweight'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Workouts
export const workouts = pgTable('workouts', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name'),
  notes: text('notes'),
  workoutDate: timestamp('workout_date').notNull(),
  duration: integer('duration'), // in minutes
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('workouts_user_id_idx').on(table.userId),
  index('workouts_workout_date_idx').on(table.workoutDate),
]);

// Exercises - Can reference catalog OR be custom
export const exercises = pgTable('exercises', {
  id: serial('id').primaryKey(),
  workoutId: integer('workout_id').notNull().references(() => workouts.id, { onDelete: 'cascade' }),
  catalogExerciseId: integer('catalog_exercise_id').references(() => exerciseCatalog.id), // Nullable for custom exercises
  customName: text('custom_name'), // Only used if catalogExerciseId is null
  notes: text('notes'),
  order: integer('order').notNull().default(0), // For ordering within workout
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('exercises_workout_id_idx').on(table.workoutId),
  index('exercises_catalog_exercise_id_idx').on(table.catalogExerciseId),
]);

// Sets
export const sets = pgTable('sets', {
  id: serial('id').primaryKey(),
  exerciseId: integer('exercise_id').notNull().references(() => exercises.id, { onDelete: 'cascade' }),
  setNumber: integer('set_number').notNull(), // 1, 2, 3, etc.
  weight: decimal('weight', { precision: 6, scale: 2 }), // e.g., 100.50 kg/lbs
  reps: integer('reps').notNull(),
  rpe: decimal('rpe', { precision: 3, scale: 1 }), // Rate of Perceived Exertion (1-10)
  notes: text('notes'),
  restTime: integer('rest_time'), // in seconds
  completed: boolean('completed').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('sets_exercise_id_idx').on(table.exerciseId),
]);

// Workout Templates
export const workoutTemplates = pgTable('workout_templates', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('workout_templates_user_id_idx').on(table.userId),
]);

// Template Exercises (for workout templates)
export const templateExercises = pgTable('template_exercises', {
  id: serial('id').primaryKey(),
  templateId: integer('template_id').notNull().references(() => workoutTemplates.id, { onDelete: 'cascade' }),
  catalogExerciseId: integer('catalog_exercise_id').references(() => exerciseCatalog.id),
  customName: text('custom_name'),
  notes: text('notes'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('template_exercises_template_id_idx').on(table.templateId),
  index('template_exercises_catalog_exercise_id_idx').on(table.catalogExerciseId),
]);

// Template Sets (for workout templates)
export const templateSets = pgTable('template_sets', {
  id: serial('id').primaryKey(),
  templateExerciseId: integer('template_exercise_id').notNull().references(() => templateExercises.id, { onDelete: 'cascade' }),
  setNumber: integer('set_number').notNull(),
  targetWeight: decimal('target_weight', { precision: 6, scale: 2 }),
  targetReps: integer('target_reps').notNull(),
  targetRpe: decimal('target_rpe', { precision: 3, scale: 1 }),
  notes: text('notes'),
  restTime: integer('rest_time'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('template_sets_template_exercise_id_idx').on(table.templateExerciseId),
]);

// Drizzle Relations
export const exerciseCatalogRelations = relations(exerciseCatalog, ({ many }) => ({
  exercises: many(exercises),
  templateExercises: many(templateExercises),
}));

export const workoutsRelations = relations(workouts, ({ many }) => ({
  exercises: many(exercises),
}));

export const exercisesRelations = relations(exercises, ({ one, many }) => ({
  workout: one(workouts, {
    fields: [exercises.workoutId],
    references: [workouts.id],
  }),
  catalogExercise: one(exerciseCatalog, {
    fields: [exercises.catalogExerciseId],
    references: [exerciseCatalog.id],
  }),
  sets: many(sets),
}));

export const setsRelations = relations(sets, ({ one }) => ({
  exercise: one(exercises, {
    fields: [sets.exerciseId],
    references: [exercises.id],
  }),
}));

export const workoutTemplatesRelations = relations(workoutTemplates, ({ many }) => ({
  templateExercises: many(templateExercises),
}));

export const templateExercisesRelations = relations(templateExercises, ({ one, many }) => ({
  template: one(workoutTemplates, {
    fields: [templateExercises.templateId],
    references: [workoutTemplates.id],
  }),
  catalogExercise: one(exerciseCatalog, {
    fields: [templateExercises.catalogExerciseId],
    references: [exerciseCatalog.id],
  }),
  templateSets: many(templateSets),
}));

export const templateSetsRelations = relations(templateSets, ({ one }) => ({
  templateExercise: one(templateExercises, {
    fields: [templateSets.templateExerciseId],
    references: [templateExercises.id],
  }),
}));

// Zod Schemas for validation
export const insertWorkoutSchema = createInsertSchema(workouts);
export const selectWorkoutSchema = createSelectSchema(workouts);

export const insertExerciseSchema = createInsertSchema(exercises);
export const selectExerciseSchema = createSelectSchema(exercises);

export const insertSetSchema = createInsertSchema(sets);
export const selectSetSchema = createSelectSchema(sets);

export const insertExerciseCatalogSchema = createInsertSchema(exerciseCatalog);
export const selectExerciseCatalogSchema = createSelectSchema(exerciseCatalog);

export const insertWorkoutTemplateSchema = createInsertSchema(workoutTemplates);
export const selectWorkoutTemplateSchema = createSelectSchema(workoutTemplates);

export const insertTemplateExerciseSchema = createInsertSchema(templateExercises);
export const selectTemplateExerciseSchema = createSelectSchema(templateExercises);

export const insertTemplateSetSchema = createInsertSchema(templateSets);
export const selectTemplateSetSchema = createSelectSchema(templateSets);

// Custom validation schemas
export const workoutWithExercisesSchema = z.object({
  name: z.string().optional(),
  notes: z.string().optional(),
  workoutDate: z.date().or(z.string()),
  duration: z.number().int().positive().optional(),
  exercises: z.array(z.object({
    catalogExerciseId: z.number().int().positive().optional(),
    customName: z.string().optional(),
    notes: z.string().optional(),
    order: z.number().int().default(0),
    sets: z.array(z.object({
      setNumber: z.number().int().positive(),
      weight: z.number().positive().optional(),
      reps: z.number().int().positive(),
      rpe: z.number().min(1).max(10).optional(),
      notes: z.string().optional(),
      restTime: z.number().int().positive().optional(),
      completed: z.boolean().default(true),
    })),
  })),
});

// Export types
export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = typeof workouts.$inferInsert;
export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = typeof exercises.$inferInsert;
export type Set = typeof sets.$inferSelect;
export type InsertSet = typeof sets.$inferInsert;
export type ExerciseCatalog = typeof exerciseCatalog.$inferSelect;
export type InsertExerciseCatalog = typeof exerciseCatalog.$inferInsert;
export type WorkoutTemplate = typeof workoutTemplates.$inferSelect;
export type InsertWorkoutTemplate = typeof workoutTemplates.$inferInsert;
export type TemplateExercise = typeof templateExercises.$inferSelect;
export type InsertTemplateExercise = typeof templateExercises.$inferInsert;
export type TemplateSet = typeof templateSets.$inferSelect;
export type InsertTemplateSet = typeof templateSets.$inferInsert;