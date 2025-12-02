import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  signInWithCustomToken 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion 
} from 'firebase/firestore';
import { 
  Dumbbell, 
  Calendar as CalendarIcon, 
  Utensils, 
  User, 
  ChevronRight, 
  ChevronLeft, 
  Activity, 
  Flame, 
  Trophy, 
  CheckCircle2, 
  Info,
  Play,
  Video,
  Timer,
  X,
  SkipForward,
  List,
  Search,
  Filter,
  Settings,
  BarChart,
  ArrowUpCircle,
  Edit3,
  Move,
  GripHorizontal,
  LogOut
} from 'lucide-react';

/**
 * FitFlow Scheduler
 * Features: Dark UI, Auto-scheduling, Diet calculation, Calendar view, Smart Workout Tracker, 
 * Exercise Library, Weight Tracking, Plan Customization, and Firebase Auth.
 */

// --- Firebase Setup ---

// Using Vite environment variables from .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// --- Knowledge Base ---

const EXERCISE_DB = {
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


const QUOTES = [
  "The body achieves what the mind believes.",
  "Your only limit is you.",
  "Don't stop when you're tired. Stop when you're done.",
  "Discipline is doing what needs to be done, even if you don't want to do it."
];

const FALLBACK_IMG = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop";

// --- Helpers ---

const getDayName = (date = new Date()) => {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

// Standardized date format YYYY-MM-DD
const getDateFormat = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const flattenExercises = () => {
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

const calculateMacros = (weightKg, goal) => {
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

const generateSchedule = (user) => {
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

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', ...props }) => {
  const base = "px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2";
  const styles = {
    primary: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-1",
    secondary: "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-zinc-700",
    outline: "border-2 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10",
    ghost: "text-zinc-400 hover:text-white hover:bg-zinc-800/50",
    danger: "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
  };
  return (
    <button onClick={onClick} className={`${base} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Card = ({ children, className = '', delay = 0 }) => (
  <div 
    className={`bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-backwards ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

const Input = ({ label, type = "text", value, onChange, placeholder, options = [] }) => (
  <div className="mb-4 group">
    <label className="block text-zinc-400 text-sm font-medium mb-2 group-focus-within:text-emerald-400 transition-colors">
      {label}
    </label>
    {options.length > 0 ? (
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <div 
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`cursor-pointer p-3 rounded-lg border text-center transition-all duration-200 
              ${value === opt.value 
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:border-zinc-600'
              }`}
          >
            {opt.label}
          </div>
        ))}
      </div>
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder-zinc-600"
      />
    )}
  </div>
);

const VideoModal = ({ videoId, onClose }) => {
  if (!videoId) return null;
  
  // Enhanced embed URL for better compatibility:
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&modestbranding=1&rel=0&showinfo=0&controls=1&origin=${origin}`;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-zinc-900 rounded-2xl border border-zinc-700 w-full max-w-4xl overflow-hidden shadow-2xl relative">
        <div className="flex justify-between items-center p-4 border-b border-zinc-800">
          <h3 className="text-white font-bold flex items-center gap-2"><Video size={20} className="text-red-500"/> Tutorial</h3>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors"><X size={20}/></button>
        </div>
        <div className="aspect-video w-full bg-black relative">
           <iframe 
            src={embedUrl} 
            title="Workout Tutorial"
            className="w-full h-full absolute inset-0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          ></iframe>
        </div>
        <div className="p-3 bg-zinc-950 flex justify-center items-center gap-3">
           <span className="text-xs text-zinc-500">Video not playing?</span>
           <a 
             href={`https://www.youtube.com/watch?v=${videoId}`} 
             target="_blank" 
             rel="noopener noreferrer"
             className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 uppercase tracking-wider"
           >
             Open in YouTube <ChevronRight size={12} />
           </a>
        </div>
      </div>
    </div>
  );
};

// --- Login View ---

const LoginView = ({ onLogin }) => (
  <div className="min-h-screen flex items-center justify-center bg-black bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black p-4">
     <div className="max-w-md w-full bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 text-center shadow-xl animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity size={48} className="text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">FitFlow</h1>
        <p className="text-zinc-400 mb-8 text-lg">Your intelligent workout companion.</p>
        
        <div className="space-y-4">
          <Button onClick={onLogin} className="w-full flex items-center justify-center gap-3 py-4 text-base">
             <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
             </svg>
             Continue with Google
          </Button>
          <p className="text-xs text-zinc-600">By continuing, you agree to our Terms & Privacy Policy.</p>
        </div>
     </div>
  </div>
);

// --- Routine Detail Modal ---

const RoutineModal = ({ workout, date, onClose }) => {
  const [showVideo, setShowVideo] = useState(null);

  if (!workout) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-zinc-900 rounded-3xl border border-zinc-700 w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative">
        <div className="flex justify-between items-start p-6 border-b border-zinc-800">
          <div>
            <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">{date}</div>
            <h3 className="text-2xl font-bold text-white">{workout.title}</h3>
            <p className="text-zinc-400 text-sm mt-1">{workout.type} Focus • {workout.exercises.length} Exercises</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors"><X size={24}/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {workout.exercises.length === 0 ? (
             <div className="text-center py-10 text-zinc-500">
               <CalendarIcon size={48} className="mx-auto mb-4 opacity-30"/>
               <p>This is a rest or active recovery day. No specific exercises.</p>
             </div>
          ) : (
            workout.exercises.map((ex, idx) => (
              <div key={idx} className="flex gap-4 bg-zinc-950/50 p-4 rounded-2xl border border-zinc-800">
                <div className="w-20 h-20 bg-zinc-800 rounded-xl overflow-hidden shrink-0">
                  <img src={ex.img} alt={ex.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-bold text-lg">{ex.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-zinc-400 mt-2">
                    <span className="bg-zinc-800 px-2 py-1 rounded">{ex.sets} Sets</span>
                    <span className="bg-zinc-800 px-2 py-1 rounded">{ex.reps} Reps</span>
                  </div>
                </div>
                <Button variant="ghost" onClick={() => setShowVideo(ex.videoId)} className="self-center !p-2 text-emerald-400"><Video size={20}/></Button>
              </div>
            ))
          )}
        </div>
      </div>
      <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
    </div>
  );
};

// --- Views ---

const Onboarding = ({ onComplete, initialName }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({
    name: initialName || '',
    weight: '',
    goal: 'maintain',
    location: 'home',
    equipment: 'none',
    daysPerWeek: 3,
    focusArea: 'none'
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);
  const update = (field, val) => setData(p => ({ ...p, [field]: val }));

  const finish = async () => {
    if (!data.name || !data.weight) return alert("Please fill in all fields");
    setIsLoading(true);
    await onComplete(data);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black">
      <div className="max-w-md w-full">
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
          ))}
        </div>

        <Card>
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2">Welcome to FitFlow</h1>
                <p className="text-zinc-400">Let's build your perfect routine.</p>
              </div>
              <Input label="What's your name?" value={data.name} onChange={(v) => update('name', v)} placeholder="Alex" />
              <Input label="Current Weight (kg)" type="number" value={data.weight} onChange={(v) => update('weight', v)} placeholder="75" />
              <Button onClick={nextStep} className="w-full">Next <ChevronRight size={18} /></Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Your Goal</h2>
              <Input 
                label="Primary Objective" 
                value={data.goal} 
                onChange={(v) => update('goal', v)}
                options={[
                  { label: 'Lose Fat', value: 'cut' },
                  { label: 'Build Muscle', value: 'bulk' },
                  { label: 'Maintain', value: 'maintain' }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Setup</h2>
              <Input 
                label="Where do you workout?" 
                value={data.location} 
                onChange={(v) => update('location', v)}
                options={[
                  { label: 'Home', value: 'home' },
                  { label: 'Gym', value: 'gym' }
                ]} 
              />
              {data.location === 'home' && (
                <Input 
                  label="Equipment Available" 
                  value={data.equipment} 
                  onChange={(v) => update('equipment', v)}
                  options={[
                    { label: 'None (Bodyweight)', value: 'none' },
                    { label: 'Dumbbells', value: 'dumbbells' }
                  ]} 
                />
              )}
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Focus Area</h2>
              <Input 
                label="Prioritize Muscle Group?" 
                value={data.focusArea} 
                onChange={(v) => update('focusArea', v)}
                options={[
                  { label: 'Balanced', value: 'none' },
                  { label: 'Chest', value: 'chest' },
                  { label: 'Arms', value: 'arms' },
                  { label: 'Legs', value: 'legs' }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Commitment</h2>
              <Input 
                label="Days per week" 
                value={data.daysPerWeek} 
                onChange={(v) => update('daysPerWeek', parseInt(v))}
                options={[
                  { label: '3 Days', value: 3 },
                  { label: '4 Days', value: 4 },
                  { label: '5 Days', value: 5 }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={finish} disabled={isLoading} className="flex-1">
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Creating...
                    </div>
                  ) : (
                    "Create Plan"
                  )}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

const CalendarView = ({ schedule, overrides, onUpdateOverrides, onEditPlan }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [dragSource, setDragSource] = useState(null); // { day, workout }
  const [selectedDay, setSelectedDay] = useState(null); // { dateString, workout }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let startDay = firstDay.getDay() - 1;
    if (startDay === -1) startDay = 6;

    const weeks = [];
    let currentWeek = Array(7).fill(null);
    let currentDayIndex = startDay;

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek[currentDayIndex] = day;
      currentDayIndex++;
      if (currentDayIndex === 7) {
        weeks.push(currentWeek);
        currentWeek = Array(7).fill(null);
        currentDayIndex = 0;
      }
    }
    if (currentWeek.some(d => d !== null)) weeks.push(currentWeek);
    return weeks;
  }, [currentDate]);

  // Helper to construct unique date key
  const getDateKey = (day) => {
    if (!day) return null;
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return getDateFormat(d);
  };

  const getWorkoutForDay = (dayNum) => {
    if (!dayNum) return null;
    const dateKey = getDateKey(dayNum);
    
    // Return override if exists
    if (overrides[dateKey]) return overrides[dateKey];

    // Fallback to default schedule
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNum);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    return schedule.schedule[dayName];
  };

  // --- Drag & Drop Handlers ---

  const handleDragStart = (e, day, workout) => {
    if (!isEditing || !workout) return;
    setDragSource({ day, workout, dateKey: getDateKey(day) });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(workout));
  };

  const handleDragOver = (e) => {
    if (!isEditing) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetDay) => {
    if (!isEditing || !dragSource) return;
    e.preventDefault();

    const targetDateKey = getDateKey(targetDay);
    const targetWorkout = getWorkoutForDay(targetDay);

    // Swap Logic
    onUpdateOverrides(prev => ({
      ...prev,
      [targetDateKey]: dragSource.workout,
      [dragSource.dateKey]: targetWorkout || { title: "Rest Day", type: "Rest", exercises: [] }
    }));

    setDragSource(null);
  };

  const handleDayClick = (day, workout) => {
    if (isEditing) return; // Don't open modal while editing
    const dateKey = getDateKey(day);
    // Safe date creation for display string
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDay({ 
      date: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), 
      workout 
    });
  };

  const monthYearString = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white capitalize">{monthYearString}</h2>
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsEditing(!isEditing)} 
            className={`!text-xs gap-2 transition-all ${isEditing ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-zinc-800 text-zinc-300'}`}
          >
            {isEditing ? <CheckCircle2 size={14}/> : <Edit3 size={14}/>}
            {isEditing ? 'Done' : 'Modify Plan'}
          </Button>
          <div className="flex gap-1 ml-2">
            <Button onClick={prevMonth} variant="secondary" className="!p-2"><ChevronLeft size={20} /></Button>
            <Button onClick={nextMonth} variant="secondary" className="!p-2"><ChevronRight size={20} /></Button>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="bg-orange-500/10 border border-orange-500/30 text-orange-200 p-3 rounded-xl text-sm flex items-center gap-2 animate-in fade-in">
          <GripHorizontal size={18}/> Drag any session to another day to swap them.
        </div>
      )}

      {/* Added overflow-x-auto wrapper for mobile responsiveness */}
      <Card className="!p-0 overflow-hidden bg-zinc-900/50 select-none">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-7 border-b border-zinc-800 bg-zinc-900">
              {days.map(d => (
                <div key={d} className="p-4 text-center text-sm font-semibold text-zinc-500 uppercase tracking-wider">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 bg-zinc-800/50 gap-px border-l border-zinc-800">
              {calendarData.map((week, wIdx) => (
                <React.Fragment key={wIdx}>
                  {week.map((day, dIdx) => {
                    const workout = getWorkoutForDay(day);
                    const isRest = workout?.type === 'Rest';
                    const hasWorkout = workout && !isRest;
                    
                    return (
                      <div 
                        key={dIdx} 
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, day)}
                        onClick={() => day && handleDayClick(day, workout)}
                        className={`min-h-[140px] bg-zinc-900 p-3 transition-colors relative group 
                          ${day ? 'hover:bg-zinc-800/80 cursor-pointer' : ''}
                          ${isEditing && day ? 'border-2 border-dashed border-zinc-700 hover:border-orange-500/50' : ''}
                        `}
                      >
                        {day && (
                          <>
                            <span className={`text-sm font-medium ${hasWorkout ? 'text-white' : 'text-zinc-600'}`}>{day}</span>
                            
                            {workout && (
                              <div 
                                draggable={isEditing}
                                onDragStart={(e) => handleDragStart(e, day, workout)}
                                className={`mt-2 p-3 rounded-xl text-xs border shadow-sm transition-transform active:scale-95
                                  ${isEditing ? 'cursor-grab active:cursor-grabbing' : ''}
                                  ${hasWorkout 
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                                  }`}
                              >
                                <div className="font-bold truncate text-sm mb-1">{workout.title}</div>
                                {!isRest && (
                                  <div className="opacity-80 flex items-center gap-1">
                                    <Dumbbell size={10}/> {workout.exercises.length} Exercises
                                  </div>
                                )}
                                {isEditing && (
                                  <div className="absolute top-2 right-2 text-zinc-500 opacity-50">
                                    <Move size={12}/>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <RoutineModal 
        workout={selectedDay?.workout} 
        date={selectedDay?.date} 
        onClose={() => setSelectedDay(null)} 
      />
    </div>
  );
};

const ExerciseLibrary = ({ onBack }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showVideo, setShowVideo] = useState(null);
  const exercises = useMemo(() => flattenExercises(), []);

  const filtered = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || ex.muscle.toLowerCase().includes(filter);
    return matchesSearch && matchesFilter;
  });

  return (
    <>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold text-white flex-1">Exercise Library</h2>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-3 text-zinc-500" size={18} />
            <input 
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500"
              placeholder="Search exercises..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="bg-zinc-900 border border-zinc-800 text-white rounded-xl px-4 py-2.5 outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">All Muscles</option>
            <option value="chest">Chest</option>
            <option value="back">Back</option>
            <option value="legs">Legs</option>
            <option value="shoulders">Shoulders</option>
            <option value="triceps">Triceps</option>
            <option value="biceps">Biceps</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ex, idx) => (
            <div key={idx} className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-700 transition-all group">
              <div className="aspect-video bg-zinc-800 relative overflow-hidden">
                 <img 
                   src={ex.img} 
                   alt={ex.name} 
                   onError={(e) => e.target.src = FALLBACK_IMG}
                   className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
                   <h3 className="text-white font-bold">{ex.name}</h3>
                   <div className="flex justify-between items-center mt-1">
                     <span className="text-xs text-emerald-400 font-mono">{ex.muscle}</span>
                     <Button variant="primary" onClick={() => setShowVideo(ex.videoId)} className="!py-1.5 !px-3 !text-xs !rounded-lg"><Play size={12}/> Watch</Button>
                   </div>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
    </>
  );
};

const ActiveWorkoutView = ({ workout, onComplete, history }) => {
  const [totalTime, setTotalTime] = useState(0);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(null);
  const [setsProgress, setSetsProgress] = useState({});
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [showVideo, setShowVideo] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [sessionRating, setSessionRating] = useState(null);
  const [weights, setWeights] = useState({}); // { [exId]: '20' }

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalTime(t => t + 1);
      if (isResting && restTimeLeft > 0) {
        setRestTimeLeft(t => t - 1);
      } else if (isResting && restTimeLeft === 0) {
        setIsResting(false);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isResting, restTimeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSetComplete = (exId, totalSets) => {
    const current = setsProgress[exId] || 0;
    if (current < totalSets) {
      setSetsProgress(prev => ({ ...prev, [exId]: current + 1 }));
      if (current + 1 < totalSets) {
        setRestTimeLeft(60); 
        setIsResting(true);
      }
    }
  };

  const skipRest = () => {
    setRestTimeLeft(0);
    setIsResting(false);
  };

  const handleWeightChange = (exId, val) => {
    setWeights(p => ({ ...p, [exId]: val }));
  };

  const getSuggestedWeight = (exId) => {
    // Check history for this exercise
    const pastLogs = history.filter(h => h.exerciseId === exId);
    if (pastLogs.length > 0) {
      const lastWeight = pastLogs[pastLogs.length - 1].weight;
      return lastWeight ? `${lastWeight}kg` : null;
    }
    return null;
  };

  const checkProgressiveOverload = (exId) => {
    // If last 3 sessions had same weight, suggest increase
    const pastLogs = history.filter(h => h.exerciseId === exId).slice(-3);
    if (pastLogs.length === 3) {
      const w = pastLogs[0].weight;
      if (pastLogs.every(l => l.weight === w) && w) return true;
    }
    return false;
  };

  const finishSession = () => {
    // Save completion data
    onComplete({
      rating: sessionRating,
      weights: weights
    });
  };

  if (showSummary) {
    return (
      <div className="max-w-md mx-auto pt-20 text-center animate-in fade-in zoom-in duration-300">
        <Trophy className="mx-auto text-yellow-500 mb-6" size={64} />
        <h2 className="text-3xl font-bold text-white mb-2">Workout Complete!</h2>
        <p className="text-zinc-400 mb-8">Great job crushing your goals today.</p>

        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 mb-8">
          <h3 className="text-white font-semibold mb-4">How was the session?</h3>
          <div className="flex gap-2 justify-center">
            {['Easy', 'Moderate', 'Hard'].map((rate) => (
              <button
                key={rate}
                onClick={() => setSessionRating(rate)}
                className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold transition-all ${
                  sessionRating === rate 
                  ? 'bg-emerald-500 text-black scale-105' 
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {rate}
              </button>
            ))}
          </div>
          {sessionRating === 'Easy' && (
            <div className="mt-4 bg-emerald-500/10 text-emerald-400 p-3 rounded-lg text-xs flex items-center gap-2">
              <ArrowUpCircle size={16} /> Considering increasing weights next time!
            </div>
          )}
        </div>

        <Button onClick={finishSession} className="w-full">Save & Close</Button>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500 pb-32">
        <div className="flex items-center justify-between mb-8 bg-zinc-900/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-800 sticky top-4 z-50 shadow-2xl">
          <div>
            <h2 className="text-xl font-bold text-white truncate max-w-[200px]">{workout.title}</h2>
            <div className="flex items-center gap-2 text-emerald-400 font-mono">
              <Activity size={16} />
              <span>{formatTime(totalTime)}</span>
            </div>
          </div>
          <Button onClick={() => setShowSummary(true)} variant="secondary" className="!py-2 !px-4 text-sm">Finish</Button>
        </div>

        {isResting && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-emerald-900/90 backdrop-blur-md border border-emerald-500/50 p-4 rounded-2xl shadow-2xl w-[90%] max-w-md flex items-center justify-between animate-in slide-in-from-bottom-4">
            <div className="flex items-center gap-4">
              <Timer className="text-emerald-400 animate-pulse" />
              <div>
                <div className="text-sm text-emerald-200">Resting...</div>
                <div className="text-2xl font-bold text-white font-mono">{formatTime(restTimeLeft)}</div>
              </div>
            </div>
            <Button onClick={skipRest} variant="primary" className="!py-2 !px-4 text-sm">Skip <SkipForward size={14}/></Button>
          </div>
        )}

        <div className="space-y-4">
          {workout.exercises.map((ex, idx) => {
            const setsDone = setsProgress[ex.id] || 0;
            const isComplete = setsDone >= ex.sets;
            const isActive = activeExerciseIndex === idx;
            const suggestIncrease = checkProgressiveOverload(ex.id);

            return (
              <div key={idx} className={`rounded-2xl border transition-all overflow-hidden ${isActive ? 'bg-zinc-900 border-emerald-500/50 shadow-lg ring-1 ring-emerald-500/20' : 'bg-zinc-900 border-zinc-800'}`}>
                <div onClick={() => setActiveExerciseIndex(isActive ? null : idx)} className="flex items-center gap-4 p-4 cursor-pointer">
                  <div className="relative w-16 h-16 bg-zinc-800 rounded-lg overflow-hidden shrink-0">
                     <img 
                       src={ex.img} 
                       alt={ex.name} 
                       onError={(e) => e.target.src = FALLBACK_IMG}
                       className="w-full h-full object-cover" 
                      />
                     {isComplete && <div className="absolute inset-0 bg-emerald-500/80 flex items-center justify-center"><CheckCircle2 className="text-white" /></div>}
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold ${isComplete ? 'text-zinc-500 line-through' : 'text-white'}`}>{ex.name}</h3>
                    <div className="text-sm text-zinc-400">{setsDone} / {ex.sets} Sets</div>
                  </div>
                  {suggestIncrease && <ArrowUpCircle className="text-emerald-500 animate-bounce" size={20} />}
                  <ChevronRight className={`transition-transform text-zinc-500 ${isActive ? 'rotate-90' : ''}`} />
                </div>

                {isActive && (
                  <div className="p-4 pt-0 border-t border-zinc-800/50">
                    <div className="flex justify-between items-center py-3">
                       <span className="text-zinc-400 text-sm">{ex.reps} Reps • {ex.muscle}</span>
                       <Button variant="ghost" onClick={(e) => { e.stopPropagation(); setShowVideo(ex.videoId); }} className="!py-1 !px-3 text-xs gap-1 text-emerald-400"><Video size={14} /> Tutorial</Button>
                    </div>
                    
                    {suggestIncrease && (
                      <div className="mb-3 bg-emerald-500/10 text-emerald-400 p-2 rounded text-xs flex items-center gap-2">
                        <ArrowUpCircle size={14}/> You've been consistent. Try increasing weight today!
                      </div>
                    )}

                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-sm text-zinc-400">Weight (kg):</span>
                      <input 
                        type="number" 
                        placeholder={getSuggestedWeight(ex.id) || "0"}
                        value={weights[ex.id] || ''}
                        onChange={(e) => handleWeightChange(ex.id, e.target.value)}
                        className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1 w-24 text-white focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: ex.sets }).map((_, sIdx) => {
                        const isSetComplete = sIdx < setsDone;
                        const isNext = sIdx === setsDone;
                        return (
                          <button
                            key={sIdx}
                            disabled={!isNext}
                            onClick={() => handleSetComplete(ex.id, ex.sets)}
                            className={`h-12 rounded-lg font-bold text-sm transition-all flex items-center justify-center ${
                              isSetComplete ? 'bg-emerald-500 text-black' : isNext ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500 animate-pulse' : 'bg-zinc-800 text-zinc-600'
                            }`}
                          >
                            {isSetComplete ? <CheckCircle2 size={18}/> : sIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
    </>
  );
};

const Dashboard = ({ user, schedule, macros, onStartWorkout, overrides }) => {
  const today = getDayName();
  
  // Specific override > Default Weekly schedule
  const todaysWorkout = overrides?.[getDateFormat(new Date())] || schedule.schedule[today];
  // Use lazy initialization for random quote to ensure it's stable across re-renders but only calculated once
  // eslint-disable-next-line
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-8">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Activity size={200} className="text-emerald-500" />
        </div>
        <div className="relative z-10">
          <h2 className="text-zinc-400 font-medium mb-1">Good Morning, {user.name}</h2>
          <h1 className="text-4xl font-bold text-white mb-4">It's {today}</h1>
          <p className="text-zinc-500 max-w-md italic">"{quote}"</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="text-orange-500" /> Today's Session
            </h3>
            <div className="flex gap-2">
              {todaysWorkout && <span className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded border border-zinc-700 flex items-center">{todaysWorkout.exercises.length} Ex</span>}
            </div>
          </div>
          
          {todaysWorkout ? (
            <Card className="border-l-4 border-l-emerald-500">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">{todaysWorkout.title}</h2>
                  <p className="text-emerald-400 font-medium">{todaysWorkout.type} Focus</p>
                </div>
                <Button onClick={() => onStartWorkout(todaysWorkout)} className="!py-2 !px-4 text-sm">Start <Play size={16} /></Button>
              </div>
              
              <div className="space-y-3">
                {todaysWorkout.exercises.length > 0 ? (
                  todaysWorkout.exercises.map((ex, idx) => (
                    <div key={idx} className="flex items-center gap-4 bg-zinc-950/50 p-3 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors group">
                      <div className="w-12 h-12 rounded-lg bg-zinc-800 overflow-hidden shrink-0">
                        <img 
                          src={ex.img} 
                          alt={ex.name} 
                          onError={(e) => e.target.src = FALLBACK_IMG}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-zinc-200">{ex.name}</h4>
                        <div className="flex gap-3 text-xs text-zinc-500 mt-1">
                          <span className="flex items-center gap-1"><Activity size={12} /> {ex.sets} Sets</span>
                          <span className="flex items-center gap-1"><Trophy size={12} /> {ex.reps} Reps</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">{ex.muscle}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-zinc-500">
                    <CalendarIcon size={24} className="mx-auto mb-2 opacity-50"/>
                    <p>Rest day or Cardio.</p>
                  </div>
                )}
              </div>
            </Card>
          ) : (
            <Card>
              <div className="text-center py-8">
                <p className="text-zinc-400 mb-4">No workout scheduled for today.</p>
                <div className="flex justify-center gap-4">
                  {/* Button removed as per request to fix unused vars, or we can keep it if we fix the prop */}
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card delay={100} className="relative overflow-hidden">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Utensils className="text-emerald-500" size={20} /> Nutrition Targets
            </h3>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-end">
                <span className="text-zinc-400">Calories</span>
                <span className="text-2xl font-bold text-white">{macros.calories}</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-white h-full w-3/4 rounded-full"></div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {[['Protein', macros.protein, 'text-emerald-400'], ['Carbs', macros.carbs, 'text-blue-400'], ['Fats', macros.fats, 'text-yellow-400']].map(([l, v, c]) => (
                  <div key={l} className="bg-zinc-950 p-2 rounded-lg text-center border border-zinc-800">
                    <div className="text-xs text-zinc-500 mb-1">{l}</div>
                    <div className={`${c} font-bold`}>{v}g</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card delay={200} className="bg-gradient-to-br from-emerald-900/20 to-zinc-900 border-emerald-500/20">
            <h3 className="text-lg font-bold text-white mb-2">Weekly Goal</h3>
            <p className="text-sm text-zinc-400 mb-3">Complete 4 workouts to maintain your streak.</p>
            <div className="flex gap-1">
              {[1,2,3,4,5,6,7].map((day) => (
                <div key={day} className={`h-8 flex-1 rounded-md flex items-center justify-center ${day <= 2 ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-600'}`}>
                  {day <= 2 && <CheckCircle2 size={16} />}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ icon: Icon, label, id, view, setView }) => (
  <button
    onClick={() => setView(id)}
    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
      view === id ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
    }`}
  >
    <Icon size={24} strokeWidth={view === id ? 2.5 : 2} />
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

// --- Main App Container ---

export default function App() {
  const [view, setView] = useState('onboarding'); 
  const [user, setUser] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [macros, setMacros] = useState(null);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [history, setHistory] = useState([]); 
  const [calendarOverrides, setCalendarOverrides] = useState({}); 
  const [isLoading, setIsLoading] = useState(true);

  // --- Auth Handlers ---

  useEffect(() => {
    const initAuth = async () => {
      // Check for environment token first (as per system instruction)
      // eslint-disable-next-line no-undef
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          // eslint-disable-next-line no-undef
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {
          console.error("Custom token auth failed", e);
        }
      }
    };
    initAuth();

    // Listen for auth state
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setIsLoading(true);
        setAuthUser(u);
        // Fetch user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', u.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser(userData.profile);
            setSchedule(userData.schedule);
            setMacros(userData.macros);
            setCalendarOverrides(userData.calendarOverrides || {});
            setHistory(userData.history || []);
            setView('dashboard');
          } else {
            // No profile yet, go to onboarding
            setView('onboarding');
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        // Logged out
        setAuthUser(null);
        setView('onboarding');
        setUser(null);
        setSchedule(null);
        setMacros(null);
        setHistory([]);
        setCalendarOverrides({});
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
      alert("Failed to login with Google. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // State clearing is handled by onAuthStateChanged
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleOnboardingComplete = async (userData) => {
    const newSchedule = generateSchedule(userData);
    const newMacros = calculateMacros(userData.weight, userData.goal);
    
    setUser(userData);
    setSchedule(newSchedule);
    setMacros(newMacros);

    if (authUser) {
      try {
        await setDoc(doc(db, 'users', authUser.uid), {
          profile: userData,
          schedule: newSchedule,
          macros: newMacros,
          calendarOverrides: {},
          history: []
        });
      } catch (e) {
        console.error("Error saving user data", e);
      }
    }
    
    setTimeout(() => setView('dashboard'), 500);
  };

  const regeneratePlan = (userData) => {
    const newSchedule = generateSchedule(userData);
    const newMacros = calculateMacros(userData.weight, userData.goal);
    setSchedule(newSchedule);
    setMacros(newMacros);
    return { newSchedule, newMacros };
  };

  const startWorkout = (workout) => {
    setActiveWorkout(workout);
    setView('active-workout');
  };

  const completeWorkout = async (result) => {
    const newHistoryItem = { 
      date: new Date().toISOString(), 
      rating: result.rating,
      weights: result.weights 
    };
    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    
    if (result.rating === 'Easy') {
      console.log("Plan updated: Increasing difficulty");
    }

    if (authUser) {
       try {
         await updateDoc(doc(db, 'users', authUser.uid), {
           history: arrayUnion(newHistoryItem)
         });
       } catch (e) {
         console.error("Error saving history", e);
       }
    }

    setActiveWorkout(null);
    setView('dashboard');
  };

  const handleEditPlan = async () => {
    if (view === 'calendar') return;
    
    const areas = ['none', 'chest', 'arms', 'legs'];
    const currentIdx = areas.indexOf(user.focusArea);
    const nextArea = areas[(currentIdx + 1) % areas.length];
    
    const newUser = { ...user, focusArea: nextArea };
    setUser(newUser);
    const { newSchedule } = regeneratePlan(newUser);
    
    alert(`Plan updated! Now focusing on: ${nextArea === 'none' ? 'Balanced' : nextArea}`);

    if (authUser) {
      try {
        await updateDoc(doc(db, 'users', authUser.uid), {
          'profile.focusArea': nextArea,
          schedule: newSchedule
        });
      } catch (e) {
         console.error("Error saving plan update", e);
      }
    }
  };

  const handleUpdateOverrides = (updateFn) => {
    setCalendarOverrides(prev => {
      const newState = updateFn(prev);
      if (authUser) {
        updateDoc(doc(db, 'users', authUser.uid), {
          calendarOverrides: newState
        }).catch(e => console.error("Error saving overrides", e));
      }
      return newState;
    });
  };

  // --- Render Logic ---

  // 1. Not Authenticated -> Show Login View
  if (!authUser) {
    return <LoginView onLogin={handleGoogleLogin} />;
  }

  // 2. Authenticated but no Profile -> Show Onboarding
  // (Or if we are specifically in the onboarding view)
  // We pre-fill name from Google Auth if available
  if (!user || view === 'onboarding') {
    return (
      <div className="font-sans antialiased text-zinc-100 bg-black min-h-screen selection:bg-emerald-500/30">
        <Onboarding 
          onComplete={handleOnboardingComplete} 
          initialName={authUser.displayName?.split(' ')[0]} 
        />
      </div>
    );
  }

  // 3. Authenticated & Profiled -> Show Main App
  return (
    <div className="font-sans antialiased text-zinc-100 bg-black min-h-screen selection:bg-emerald-500/30 pb-24 md:pb-0">
      <nav className="fixed md:left-0 md:top-0 md:h-screen md:w-24 w-full bottom-0 bg-zinc-900/80 backdrop-blur-xl border-t md:border-t-0 md:border-r border-zinc-800 z-50 flex md:flex-col items-center justify-around md:justify-center md:gap-8 p-4 md:py-8">
        <div className="hidden md:block absolute top-8 text-emerald-500">
          <Activity size={32} />
        </div>
        <NavItem icon={Dumbbell} label="Workout" id="dashboard" view={view} setView={setView} />
        <NavItem icon={List} label="Exercises" id="exercises" view={view} setView={setView} />
        <NavItem icon={CalendarIcon} label="Calendar" id="calendar" view={view} setView={setView} />
        <NavItem icon={User} label="Profile" id="profile" view={view} setView={setView} />
      </nav>

      {/* Main Content Area - Updated for correct centering and layout */}
      <main className="md:pl-24 min-h-screen bg-black transition-all duration-300">
        <div className="max-w-7xl mx-auto p-4 md:p-8 w-full">
          {/* Top Bar (Mobile Only) */}
          <div className="md:hidden flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-emerald-500 font-bold text-xl"><Activity /> FitFlow</div>
            <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center"><User size={16} /></div>
          </div>

          {view === 'dashboard' && <Dashboard user={user} schedule={schedule} macros={macros} onStartWorkout={startWorkout} onEditPlan={handleEditPlan} overrides={calendarOverrides} />}
          {view === 'exercises' && <ExerciseLibrary onBack={() => setView('dashboard')} />}
          {view === 'calendar' && <CalendarView schedule={schedule} overrides={calendarOverrides} onUpdateOverrides={handleUpdateOverrides} onEditPlan={handleEditPlan} />}
          {view === 'active-workout' && <ActiveWorkoutView workout={activeWorkout} onComplete={completeWorkout} history={history} />}
          {view === 'profile' && (
            <div className="flex items-center justify-center h-[70vh] text-zinc-500">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center overflow-hidden border-2 border-zinc-700">
                   {authUser.photoURL ? (
                     <img src={authUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                   ) : (
                     <User size={48} className="opacity-50" />
                   )}
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{user.name}</h2>
                <p className="text-zinc-400 mb-6">{authUser.email}</p>
                
                <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mb-8">
                   <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                      <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Goal</div>
                      <div className="text-emerald-400 capitalize font-bold">{user.goal}</div>
                   </div>
                   <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                      <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Focus</div>
                      <div className="text-emerald-400 capitalize font-bold">{user.focusArea}</div>
                   </div>
                </div>

                <div className="space-y-3">
                  <Button variant="secondary" onClick={() => setView('onboarding')} className="w-full max-w-xs mx-auto">Edit Profile</Button>
                  <Button variant="danger" onClick={handleLogout} className="w-full max-w-xs mx-auto flex items-center justify-center gap-2">
                    <LogOut size={16} /> Sign Out
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fadeIn 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
}