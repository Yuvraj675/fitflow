import React, { useState } from 'react';
import { Activity, Flame, Play, Calendar as CalendarIcon, Utensils, CheckCircle2 } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import { getDayName, getDateFormat } from '../utils/helpers';
import { QUOTES, FALLBACK_IMG } from '../utils/data';

const Dashboard = ({ user, schedule, macros, onStartWorkout, overrides }) => {
  const today = getDayName();
  
  // Specific override > Default Weekly schedule
  const todaysWorkout = overrides?.[getDateFormat(new Date())] || schedule.schedule[today];
  
  // Use lazy initialization for random quote to ensure it's stable across re-renders but only calculated once
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-6 md:p-8">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Activity size={200} className="text-emerald-500" />
        </div>
        <div className="relative z-10">
          <h2 className="text-zinc-400 font-medium mb-1 text-sm md:text-base">Good Morning, {user.name}</h2>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">It's {today}</h1>
          <p className="text-zinc-500 max-w-md italic text-sm md:text-base">"{quote}"</p>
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

// Helper for the Trophy icon needed in Dashboard
const Trophy = ({ size, className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
);

export default Dashboard;
