import React, { useState, useMemo } from 'react';
import { Search, Play } from 'lucide-react';
import Button from '../components/Button';
import VideoModal from '../components/VideoModal';
import { flattenExercises } from '../utils/helpers';
import { FALLBACK_IMG } from '../utils/data';

const ExerciseLibrary = () => {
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

export default ExerciseLibrary;
