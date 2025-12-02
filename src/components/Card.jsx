import React from 'react';

const Card = ({ children, className = '', delay = 0 }) => (
  <div 
    className={`bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-backwards ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

export default Card;
