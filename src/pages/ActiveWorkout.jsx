import React, { useState, useEffect } from 'react';
import { Trophy, Activity, Timer, SkipForward, CheckCircle2, ArrowUpCircle, ChevronRight, Video } from 'lucide-react';
import Button from '../components/Button';
import VideoModal from '../components/VideoModal';
import { FALLBACK_IMG } from '../utils/data';

const ActiveWorkout = ({ workout, onComplete, history }) => {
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

  if (!workout) return <div>No workout data</div>;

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
                className={`cursor-pointer flex-1 py-3 px-2 rounded-xl text-sm font-bold transition-all ${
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
            <h2 className="text-lg md:text-xl font-bold text-white truncate max-w-[150px] md:max-w-[200px]">{workout.title}</h2>
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm md:text-base">
              <Activity size={16} />
              <span>{formatTime(totalTime)}</span>
            </div>
          </div>
          <Button onClick={() => setShowSummary(true)} variant="secondary" className="!py-2 !px-4 text-xs md:text-sm">Finish</Button>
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
                            className={`cursor-pointer h-12 rounded-lg font-bold text-sm transition-all flex items-center justify-center ${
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

export default ActiveWorkout;
