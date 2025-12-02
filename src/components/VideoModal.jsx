import React, { useState, useEffect } from 'react';
import { Video, X, ChevronRight, Smartphone, Monitor } from 'lucide-react';

const VideoModal = ({ videoId, onClose }) => {
  const [isPortrait, setIsPortrait] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!videoId) return null;
  
  // Enhanced embed URL for better compatibility:
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&modestbranding=1&rel=0&showinfo=0&controls=1&origin=${origin}`;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className={`bg-zinc-900 rounded-2xl border border-zinc-700 w-full overflow-hidden shadow-2xl relative transition-all duration-300 ${isPortrait ? 'max-w-sm' : 'max-w-4xl'}`}>
        <div className="flex justify-between items-center p-3 md:p-4 border-b border-zinc-800">
          <h3 className="text-white font-bold flex items-center gap-2 text-sm md:text-base"><Video size={16} className="text-red-500"/> Tutorial</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsPortrait(!isPortrait)} 
              className="cursor-pointer p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white"
              title={isPortrait ? "Switch to Landscape" : "Switch to Portrait (Shorts)"}
            >
              {isPortrait ? <Monitor size={18} /> : <Smartphone size={18} />}
            </button>
            <button onClick={onClose} className="cursor-pointer p-2 hover:bg-zinc-800 rounded-full transition-colors"><X size={20}/></button>
          </div>
        </div>
        <div className={`w-full bg-black relative ${isPortrait ? 'aspect-[9/16]' : 'aspect-video'}`}>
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
           <span className="text-[10px] md:text-xs text-zinc-500">Video not playing?</span>
           <a 
             href={`https://www.youtube.com/watch?v=${videoId}`} 
             target="_blank" 
             rel="noopener noreferrer"
             className="text-[10px] md:text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 uppercase tracking-wider"
           >
             Open in YouTube <ChevronRight size={12} />
           </a>
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
