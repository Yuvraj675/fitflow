export const EXERCISE_DB = {
  gym: {
    push: [
      { id: 'bp', name: "Barbell Bench Press", sets: 4, reps: "8-10", muscle: "Chest", videoId: "hWbUlkb5Ms4" },
      { id: 'ohp', name: "Overhead Press", sets: 3, reps: "8-12", muscle: "Shoulders", videoId: "4LBVP2Oe7fg" },
      { id: 'idp', name: "Incline Dumbbell Press", sets: 3, reps: "10-12", muscle: "Upper Chest", videoId: "8fXfwG4ftaQ" },
      { id: 'tp', name: "Tricep Pushdowns", sets: 3, reps: "12-15", muscle: "Triceps", videoId: "-PqzEk57xiw" },
      { id: 'lr', name: "Lateral Raises", sets: 4, reps: "15-20", muscle: "Side Delts", videoId: "Kl3LEzQ5Zqs" },
    ],
    pull: [
      { id: 'dl', name: "Deadlifts", sets: 3, reps: "5", muscle: "Back/Legs", videoId: "xNwpvDuZJ3k" },
      { id: 'pu', name: "Pull-Ups", sets: 4, reps: "8-12", muscle: "Lats", videoId: "ZPG8OsHKXLw" },
      { id: 'br', name: "Barbell Rows", sets: 3, reps: "8-10", muscle: "Mid Back", videoId: "phVtqawIgbk" },
      { id: 'fp', name: "Face Pulls", sets: 3, reps: "15", muscle: "Rear Delts", videoId: "yj1w-EPj9tI" },
      { id: 'bc', name: "Bicep Curls", sets: 3, reps: "10-12", muscle: "Biceps", videoId: "MKWBV29S6c0" },
    ],
    legs: [
      { id: 'sq', name: "Barbell Squats", sets: 4, reps: "6-8", muscle: "Quads", videoId: "PPmvh7gBTi0" },
      { id: 'rdl', name: "Romanian Deadlifts", sets: 3, reps: "8-10", muscle: "Hamstrings", videoId: "5rIqP63yWFg" },
      { id: 'lp', name: "Leg Press", sets: 3, reps: "10-12", muscle: "Quads", videoId: "nDh_BlnLCGc" },
      { id: 'cr', name: "Calf Raises", sets: 4, reps: "15-20", muscle: "Calves", videoId: "baEXLy09Ncc" },
    ],
    fullbody: [
      { id: 'gs', name: "Goblet Squats", sets: 3, reps: "10", muscle: "Legs", videoId: "1M_ICfCT69E" },
      { id: 'dp', name: "Dumbbell Press", sets: 3, reps: "10", muscle: "Chest", videoId: "WbCEvFA0NJs" },
      { id: 'dr', name: "Dumbbell Rows", sets: 3, reps: "10", muscle: "Back", videoId: "WkFX6_GxAs8" },
    ]
  },
  home: {
    no_equipment: [
      { id: 'push', name: "Push-ups", sets: 4, reps: "AMRAP", muscle: "Chest", videoId: "4Bc1tPaYkOo" },
      { id: 'bsq', name: "Bodyweight Squats", sets: 4, reps: "20", muscle: "Legs", videoId: "eFEVKmp3M4g" },
      { id: 'lng', name: "Lunges", sets: 3, reps: "12/leg", muscle: "Legs", videoId: "3XDriUn0udo" },
      { id: 'plk', name: "Plank", sets: 3, reps: "60s", muscle: "Core", videoId: "xe2MXatLTUw" },
      { id: 'bur', name: "Burpees", sets: 3, reps: "10", muscle: "Full Body", videoId: "TU8QYVW0gDU" },
    ],
    dumbbells: [
      { id: 'dgs', name: "Dumbbell Goblet Squat", sets: 4, reps: "12", muscle: "Legs", videoId: "eLX_dyvooKQ" },
      { id: 'dfp', name: "Dumbbell Floor Press", sets: 3, reps: "12", muscle: "Chest", videoId: "UBmpZ7l5Nlk" },
      { id: 'dohp', name: "DB Overhead Press", sets: 3, reps: "10", muscle: "Shoulders", videoId: "OLePvpxQEGk" },
      { id: 'sar', name: "Single Arm Row", sets: 3, reps: "12", muscle: "Back", videoId: "G18ysBYu5Mw" },
    ]
  }
};

export const QUOTES = [
  "The body achieves what the mind believes.",
  "Your only limit is you.",
  "Don't stop when you're tired. Stop when you're done.",
  "Discipline is doing what needs to be done, even if you don't want to do it."
];

export const FALLBACK_IMG = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop";
