import { WorkoutPhase, WorkoutSection, ExerciseType, Exercise } from './types';

export const WARMUP_SECTION: WorkoutSection = {
  id: WorkoutPhase.WARMUP,
  title: "Warm-up (0:00–2:00)",
  totalDurationSeconds: 120,
  exercises: [
    {
      id: 'w1',
      name: 'Shoulder Blade Circles + Arm Swings',
      description: 'Fast, not precious.',
      gymVariant: 'Shoulder Blade Circles + Arm Swings',
      homeVariant: 'Shoulder Blade Circles + Arm Swings',
      type: ExerciseType.TIMED,
      durationSeconds: 30
    },
    {
      id: 'w2',
      name: 'Activation',
      description: 'Get blood flowing to the back.',
      gymVariant: 'Band Pull-aparts OR Air Rows',
      homeVariant: 'Band Pull-aparts OR Air Rows',
      type: ExerciseType.TIMED,
      durationSeconds: 30
    },
    {
      id: 'w3',
      name: 'Specific Warm-up',
      description: 'Light warm-up set on your first back move.',
      gymVariant: 'Light Lat Pulldown',
      homeVariant: 'Light DB Row',
      type: ExerciseType.TIMED,
      durationSeconds: 60
    }
  ]
};

export const MAIN_SUPERSET_SECTION: WorkoutSection = {
  id: WorkoutPhase.MAIN_SUPERSET,
  title: "Main Superset (2:00–14:00)",
  totalDurationSeconds: 720, // 12 mins
  rounds: 3,
  exercises: [
    {
      id: 'a1',
      name: 'A1) Vertical Pull (S-Tier)',
      description: 'Big lat driver. 8-12 reps. 1-2 RIR.',
      gymVariant: 'Neutral-grip Lat Pulldown',
      homeVariant: '1-arm DB Row (Vertical Substitute)',
      type: ExerciseType.REPS,
      targetReps: '8–12 reps',
      notes: 'Stop with 1–2 reps in reserve. No grinding.'
    },
    {
      id: 'a2',
      name: 'A2) Row (S-Tier)',
      description: 'Elbow closer to hip if doing DB Row again.',
      gymVariant: 'Chest-supported Row OR Cable Row (Close/Neutral)',
      homeVariant: '1-arm DB Row (2nd angle) OR Supported Row',
      type: ExerciseType.REPS,
      targetReps: '8–12 reps',
      notes: 'Last rep slow and controlled, not a yoga seizure.'
    }
  ]
};

export const ACCESSORY_SUPERSET_SECTION: WorkoutSection = {
  id: WorkoutPhase.ACCESSORY_SUPERSET,
  title: "Accessory Superset (14:00–20:00)",
  totalDurationSeconds: 360, // 6 mins
  rounds: 2,
  exercises: [
    {
      id: 'b1',
      name: 'B1) Rear Delt / Upper Back',
      description: 'Posture focus. Light & strict.',
      gymVariant: 'Rope Face Pull',
      homeVariant: 'Rear-delt DB Raises (or Band Face Pulls)',
      type: ExerciseType.REPS,
      targetReps: '10–15 reps'
    },
    {
      id: 'b2',
      name: 'B2) Biceps (Elbow Friendly)',
      description: 'Neutral grip only. No supination.',
      gymVariant: 'Preacher Hammer Curl OR Machine Preacher',
      homeVariant: 'Hammer Curl (Neutral Grip)',
      type: ExerciseType.REPS,
      targetReps: '10–15 reps',
      notes: 'If elbow complains: lighten load, slow down.'
    }
  ]
};

export const CARDIO_BAG_EXERCISE: Exercise = {
  id: 'c_bag',
  name: 'Heavy Bag Intervals',
  description: '10 Rounds: 30s Hard / 30s Easy.',
  gymVariant: 'Heavy Bag',
  homeVariant: 'Heavy Bag (or Shadow Box)',
  type: ExerciseType.TIMED,
  durationSeconds: 600, // Total 10 mins, handled by interval logic
  notes: 'Hard = crisp combos. Easy = bounce, breathe.'
};

export const CARDIO_STEADY_EXERCISE: Exercise = {
  id: 'c_steady',
  name: 'Steady State Cardio',
  description: 'Incline walk or bike.',
  gymVariant: 'Incline Walk / Bike',
  homeVariant: 'Brisk Walk / Bike',
  type: ExerciseType.TIMED,
  durationSeconds: 600,
  notes: 'Can speak in short sentences pace.'
};