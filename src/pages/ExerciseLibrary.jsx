import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Play, ChevronDown, Check, Dumbbell } from 'lucide-react';
import Button from '../components/Button';
import VideoModal from '../components/VideoModal';
import { flattenExercises } from '../utils/helpers';
import { FALLBACK_IMG } from '../utils/data';

const CustomDropdown = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel = options.find(o => o.value === value)?.label || options[0].label;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full md:w-[200px] flex items-center justify-between bg-zinc-900 border border-zinc-800 text-white rounded-xl px-4 py-2.5 hover:border-emerald-500/50 transition-colors"
      >
        <span className="truncate mr-2">{selectedLabel}</span>
        <ChevronDown size={16} className={`text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-full bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-[300px] overflow-y-auto py-1">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center justify-between group transition-colors"
              >
                {opt.label}
                {value === opt.value && <Check size={14} className="text-emerald-500" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ExerciseCard = ({ ex, onPlay }) => (
  <div className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-emerald-500/30 transition-all group shadow-lg hover:shadow-emerald-500/10">
    <div className="aspect-video bg-zinc-800 relative overflow-hidden">
        <img 
          src={ex.img} 
          alt={ex.name} 
          onError={(e) => e.target.src = FALLBACK_IMG}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-4">
          <h3 className="text-white font-bold text-lg leading-tight mb-1">{ex.name}</h3>
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-wider">
              {ex.muscle}
            </span>
            <Button 
              variant="primary" 
              onClick={() => onPlay(ex.videoId)} 
              className="!py-1.5 !px-3 !text-xs !rounded-lg !bg-white/10 backdrop-blur-sm hover:!bg-emerald-500 border-none"
            >
              <Play size={12}/> Watch
            </Button>
          </div>
        </div>
    </div>
  </div>
);

const ExerciseLibrary = () => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showVideo, setShowVideo] = useState(null);
  
  // Use useMemo to keep the raw list stable
  const allExercises = useMemo(() => flattenExercises(), []);

  // Derived state for filtering
  const filteredList = useMemo(() => {
    return allExercises.filter(ex => {
      const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
      // Filter strictly if not 'all', otherwise we might show groups later
      const matchesFilter = filter === 'all' || ex.muscle.toLowerCase().includes(filter);
      return matchesSearch && matchesFilter;
    });
  }, [allExercises, filter, search]);

  // Grouping logic
  const groupedExercises = useMemo(() => {
    if (filter !== 'all') return null; // No grouping if specific filter is active (unless we want to group by sub-categories, but let's keep it simple)
    
    // Group by Muscle (normalize slightly)
    const groups = {};
    filteredList.forEach(ex => {
      // Simplified grouping: "Chest", "Back", "Legs", etc.
      // Since data has specific muscles like "Upper Chest", "Lats", etc., we might want to map them or just use the raw string.
      // Let's try to group by the exact 'muscle' field for now as it maps fairly well in the DB.
      // OR better: Map specific muscles to broad categories if needed.
      // For now, let's use the `muscle` field directly but cleaner.
      
      const groupName = ex.muscle.split('/')[0].trim(); // "Back/Legs" -> "Back"
      if (!groups[groupName]) groups[groupName] = [];
      groups[groupName].push(ex);
    });
    return groups;
  }, [filteredList, filter]);

  const filterOptions = [
    { label: 'All Muscles', value: 'all' },
    { label: 'Chest', value: 'chest' },
    { label: 'Back', value: 'back' },
    { label: 'Legs', value: 'legs' },
    { label: 'Shoulders', value: 'shoulders' },
    { label: 'Triceps', value: 'triceps' },
    { label: 'Biceps', value: 'biceps' },
    { label: 'Core', value: 'core' },
  ];

  return (
    <>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 min-h-[80vh]">
        {/* Header & Controls */}
        <div className="sticky top-0 bg-black/80 backdrop-blur-xl z-40 py-4 -mx-4 px-4 border-b border-zinc-800/50 md:static md:bg-transparent md:backdrop-blur-none md:py-0 md:border-none md:px-0">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
            <h2 className="text-3xl font-bold text-white flex-1 flex items-center gap-3">
              <Dumbbell className="text-emerald-500 hidden md:block" />
              Exercise Library
            </h2>
            
            <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-none md:min-w-[240px]">
                <Search className="absolute left-3 top-3 text-zinc-500" size={18} />
                <input 
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500 transition-all"
                  placeholder="Find an exercise..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="flex-1 md:flex-none">
                <CustomDropdown 
                  options={filterOptions} 
                  value={filter} 
                  onChange={setFilter} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-10">
          {groupedExercises ? (
            // Render Groups
            Object.keys(groupedExercises).sort().map(group => (
              <div key={group} className="space-y-4">
                <h3 className="text-xl font-bold text-emerald-400 border-b border-zinc-800 pb-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  {group}
                  <span className="text-zinc-600 text-sm font-normal ml-auto">{groupedExercises[group].length} Exercises</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupedExercises[group].map((ex, idx) => (
                    <ExerciseCard key={idx} ex={ex} onPlay={setShowVideo} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            // Render Flat List (Filtered)
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredList.length > 0 ? (
                filteredList.map((ex, idx) => (
                  <ExerciseCard key={idx} ex={ex} onPlay={setShowVideo} />
                ))
              ) : (
                <div className="col-span-full text-center py-20 text-zinc-500">
                  <Dumbbell size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No exercises found matching your search.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
    </>
  );
};

export default ExerciseLibrary;
