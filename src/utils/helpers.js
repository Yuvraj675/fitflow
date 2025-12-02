import { EXERCISE_DB } from './data';

export const getDayName = (date = new Date()) => {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

// Standardized date format YYYY-MM-DD
export const getDateFormat = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const flattenExercises = () => {
  const all = [];
  Object.keys(EXERCISE_DB).forEach(loc => {
    Object.keys(EXERCISE_DB[loc]).forEach(cat => {
      EXERCISE_DB[loc][cat].forEach(ex => {
        if (!all.find(i => i.id === ex.id)) {
           all.push({
             ...ex, 
             category: cat,
             location: loc,
             // Use YouTube thumbnail max res if available, else mqdefault
             img: `https://img.youtube.com/vi/${ex.videoId}/mqdefault.jpg`
           });
        }
      });
    });
  });
  return all;
};

export const calculateMacros = (weightKg, goal) => {
  const baseCal = weightKg * 24 * 1.3; 
  let targetCal = baseCal;
  let proteinMul = 1.8;

  if (goal === 'cut') {
    targetCal = baseCal - 500;
    proteinMul = 2.2;
  } else if (goal === 'bulk') {
    targetCal = baseCal + 300;
    proteinMul = 1.6;
  }

  const protein = Math.round(weightKg * proteinMul);
  const fats = Math.round((targetCal * 0.25) / 9);
  const carbs = Math.round((targetCal - (protein * 4) - (fats * 9)) / 4);

  return { calories: Math.round(targetCal), protein, fats, carbs };
};

export const generateSchedule = (user) => {
  const { location, equipment, daysPerWeek, focusArea } = user;
  
  const schedule = {
    Monday: null, Tuesday: null, Wednesday: null, Thursday: null, Friday: null, Saturday: null, Sunday: null
  };

  let planName = "";
  const getExercises = (type, category) => {
    const list = JSON.parse(JSON.stringify(EXERCISE_DB[type][category]));
    return list.map(ex => ({
      ...ex,
      img: `https://img.youtube.com/vi/${ex.videoId}/mqdefault.jpg`
    }));
  };

  const addFocus = (exercises, muscle) => {
    if (muscle === 'none') return exercises;
    return exercises.map(ex => ex.muscle.toLowerCase().includes(muscle) ? { ...ex, sets: ex.sets + 1 } : ex);
  };

  if (location === 'gym') {
    if (daysPerWeek >= 4) {
      planName = focusArea !== 'none' ? `Upper / Lower (${focusArea} Focus)` : "Upper / Lower Split";
      
      let upperA = [...getExercises('gym', 'push').slice(0,3), ...getExercises('gym', 'pull').slice(0,3)];
      let lowerA = getExercises('gym', 'legs');
      
      if (focusArea === 'chest') upperA = addFocus(upperA, 'chest');
      if (focusArea === 'legs') lowerA = addFocus(lowerA, 'quads');

      schedule.Monday = { title: "Upper Body Power", type: "Upper", exercises: upperA };
      schedule.Tuesday = { title: "Lower Body Power", type: "Lower", exercises: lowerA };
      schedule.Wednesday = { title: "Active Recovery", type: "Rest", exercises: [] };
      schedule.Thursday = { title: "Upper Body Hypertrophy", type: "Upper", exercises: upperA };
      schedule.Friday = { title: "Lower Body Hypertrophy", type: "Lower", exercises: lowerA };
      schedule.Saturday = { title: "Cardio / Abs", type: "Cardio", exercises: [] };
      schedule.Sunday = { title: "Rest Day", type: "Rest", exercises: [] };
    } else {
      planName = "Full Body Split";
      const fb = getExercises('gym', 'fullbody');
      schedule.Monday = { title: "Full Body A", type: "Full", exercises: addFocus(fb, focusArea) };
      schedule.Wednesday = { title: "Full Body B", type: "Full", exercises: addFocus(fb, focusArea) };
      schedule.Friday = { title: "Full Body C", type: "Full", exercises: addFocus(fb, focusArea) };
    }
  } else {
    // Home logic
    const pool = equipment === 'dumbbells' ? getExercises('home', 'dumbbells') : getExercises('home', 'no_equipment');
    planName = equipment === 'dumbbells' ? "Home Dumbbell Blitz" : "Bodyweight Mastery";
    
    schedule.Monday = { title: "Total Body", type: "Full", exercises: pool };
    schedule.Tuesday = { title: "Cardio & Core", type: "Cardio", exercises: [] };
    schedule.Wednesday = { title: "Total Body", type: "Full", exercises: pool };
    schedule.Thursday = { title: "Active Recovery", type: "Rest", exercises: [] };
    schedule.Friday = { title: "HIIT Finisher", type: "HIIT", exercises: pool };
    schedule.Saturday = { title: "Mobility", type: "Rest", exercises: [] };
    schedule.Sunday = { title: "Rest", type: "Rest", exercises: [] };
  }
  
  return { schedule, planName };
};
