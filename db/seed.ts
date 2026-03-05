import 'dotenv/config';
import { db } from './index';
import { exerciseCatalog } from './schema';

// Common exercises to seed
const defaultExercises = [
  // Chest
  { name: 'Bench Press', category: 'chest', equipment: 'barbell', description: 'Flat bench press with barbell' },
  { name: 'Incline Bench Press', category: 'chest', equipment: 'barbell', description: 'Incline bench press with barbell' },
  { name: 'Dumbbell Bench Press', category: 'chest', equipment: 'dumbbell', description: 'Flat bench press with dumbbells' },
  { name: 'Incline Dumbbell Press', category: 'chest', equipment: 'dumbbell', description: 'Incline press with dumbbells' },
  { name: 'Chest Fly', category: 'chest', equipment: 'dumbbell', description: 'Chest fly with dumbbells or cables' },
  { name: 'Push Up', category: 'chest', equipment: 'bodyweight', description: 'Bodyweight push up' },
  { name: 'Cable Crossover', category: 'chest', equipment: 'cable', description: 'Cable crossover for chest' },

  // Back
  { name: 'Deadlift', category: 'back', equipment: 'barbell', description: 'Conventional deadlift' },
  { name: 'Bent Over Row', category: 'back', equipment: 'barbell', description: 'Bent over barbell row' },
  { name: 'Pull Up', category: 'back', equipment: 'bodyweight', description: 'Bodyweight pull up' },
  { name: 'Lat Pulldown', category: 'back', equipment: 'machine', description: 'Lat pulldown machine' },
  { name: 'Seated Cable Row', category: 'back', equipment: 'cable', description: 'Seated cable row' },
  { name: 'T-Bar Row', category: 'back', equipment: 'machine', description: 'T-bar row machine' },
  { name: 'Face Pull', category: 'back', equipment: 'cable', description: 'Cable face pull for rear delts' },

  // Legs
  { name: 'Squat', category: 'legs', equipment: 'barbell', description: 'Barbell back squat' },
  { name: 'Front Squat', category: 'legs', equipment: 'barbell', description: 'Barbell front squat' },
  { name: 'Leg Press', category: 'legs', equipment: 'machine', description: 'Leg press machine' },
  { name: 'Romanian Deadlift', category: 'legs', equipment: 'barbell', description: 'Romanian deadlift for hamstrings' },
  { name: 'Leg Curl', category: 'legs', equipment: 'machine', description: 'Leg curl machine' },
  { name: 'Leg Extension', category: 'legs', equipment: 'machine', description: 'Leg extension machine' },
  { name: 'Lunge', category: 'legs', equipment: 'barbell', description: 'Barbell lunge' },
  { name: 'Bulgarian Split Squat', category: 'legs', equipment: 'dumbbell', description: 'Bulgarian split squat with dumbbells' },
  { name: 'Calf Raise', category: 'legs', equipment: 'machine', description: 'Calf raise machine' },

  // Shoulders
  { name: 'Overhead Press', category: 'shoulders', equipment: 'barbell', description: 'Barbell overhead press' },
  { name: 'Dumbbell Shoulder Press', category: 'shoulders', equipment: 'dumbbell', description: 'Dumbbell shoulder press' },
  { name: 'Lateral Raise', category: 'shoulders', equipment: 'dumbbell', description: 'Dumbbell lateral raise' },
  { name: 'Front Raise', category: 'shoulders', equipment: 'dumbbell', description: 'Dumbbell front raise' },
  { name: 'Rear Delt Fly', category: 'shoulders', equipment: 'dumbbell', description: 'Rear delt fly with dumbbells' },
  { name: 'Upright Row', category: 'shoulders', equipment: 'barbell', description: 'Barbell upright row' },
  { name: 'Shrug', category: 'shoulders', equipment: 'barbell', description: 'Barbell shrug' },

  // Arms
  { name: 'Bicep Curl', category: 'arms', equipment: 'dumbbell', description: 'Dumbbell bicep curl' },
  { name: 'Hammer Curl', category: 'arms', equipment: 'dumbbell', description: 'Dumbbell hammer curl' },
  { name: 'Preacher Curl', category: 'arms', equipment: 'barbell', description: 'Barbell preacher curl' },
  { name: 'Tricep Pushdown', category: 'arms', equipment: 'cable', description: 'Cable tricep pushdown' },
  { name: 'Skull Crusher', category: 'arms', equipment: 'barbell', description: 'Barbell skull crusher (lying tricep extension)' },
  { name: 'Overhead Tricep Extension', category: 'arms', equipment: 'dumbbell', description: 'Dumbbell overhead tricep extension' },
  { name: 'Dip', category: 'arms', equipment: 'bodyweight', description: 'Bodyweight dip' },

  // Core
  { name: 'Plank', category: 'core', equipment: 'bodyweight', description: 'Front plank' },
  { name: 'Russian Twist', category: 'core', equipment: 'bodyweight', description: 'Russian twist' },
  { name: 'Leg Raise', category: 'core', equipment: 'bodyweight', description: 'Lying leg raise' },
  { name: 'Cable Crunch', category: 'core', equipment: 'cable', description: 'Cable crunch' },
  { name: 'Hanging Leg Raise', category: 'core', equipment: 'bodyweight', description: 'Hanging leg raise' },
  { name: 'Ab Wheel Rollout', category: 'core', equipment: 'wheel', description: 'Ab wheel rollout' },
];

async function seedDatabase() {
  console.log('Starting seed...');

  try {
    // Check if any exercises already exist
    const existingExercises = await db.select().from(exerciseCatalog).limit(1);

    if (existingExercises.length > 0) {
      console.log('Exercise catalog already has data. Skipping seed.');
      return;
    }

    // Insert default exercises
    console.log(`Inserting ${defaultExercises.length} exercises...`);

    for (const exercise of defaultExercises) {
      await db.insert(exerciseCatalog).values({
        name: exercise.name,
        category: exercise.category,
        equipment: exercise.equipment,
        description: exercise.description,
      }).onConflictDoNothing({ target: exerciseCatalog.name });
    }

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seed script finished.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seed script failed:', error);
      process.exit(1);
    });
}

export { seedDatabase, defaultExercises };