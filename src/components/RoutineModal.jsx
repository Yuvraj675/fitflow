import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Video } from 'lucide-react';
import Button from './Button';
import VideoModal from './VideoModal';

const RoutineModal = ({ workout, date, onClose }) => {
  const [showVideo, setShowVideo] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!workout) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-zinc-900 rounded-3xl border border-zinc-700 w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative">
        <div className="flex justify-between items-start p-4 md:p-6 border-b border-zinc-800">
          <div>
            <div className="text-[10px] md:text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">{date}</div>
            <h3 className="text-xl md:text-2xl font-bold text-white">{workout.title}</h3>
            <p className="text-zinc-400 text-xs md:text-sm mt-1">{workout.type} Focus • {workout.exercises.length} Exercises</p>
          </div>
          <button onClick={onClose} className="cursor-pointer p-2 hover:bg-zinc-800 rounded-full transition-colors"><X size={20} className="md:w-6 md:h-6" /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 md:space-y-4">
          {workout.exercises.length === 0 ? (
             <div className="text-center py-10 text-zinc-500">
               <CalendarIcon size={48} className="mx-auto mb-4 opacity-30"/>
               <p>This is a rest or active recovery day. No specific exercises.</p>
             </div>
          ) : (
            workout.exercises.map((ex, idx) => (
              <div key={idx} className="flex gap-3 md:gap-4 bg-zinc-950/50 p-3 md:p-4 rounded-2xl border border-zinc-800">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-zinc-800 rounded-xl overflow-hidden shrink-0">
                  <img src={ex.img} alt={ex.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-bold text-base md:text-lg truncate">{ex.name}</h4>
                  <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm text-zinc-400 mt-1 md:mt-2">
                    <span className="bg-zinc-800 px-1.5 py-0.5 md:px-2 md:py-1 rounded">{ex.sets} Sets</span>
                    <span className="bg-zinc-800 px-1.5 py-0.5 md:px-2 md:py-1 rounded">{ex.reps} Reps</span>
                  </div>
                </div>
                <Button variant="ghost" onClick={() => setShowVideo(ex.videoId)} className="self-center !p-1.5 md:!p-2 text-emerald-400"><Video size={18} className="md:w-5 md:h-5" /></Button>
              </div>
            ))
          )}
        </div>
      </div>
      <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
    </div>
  );
};

export default RoutineModal;
