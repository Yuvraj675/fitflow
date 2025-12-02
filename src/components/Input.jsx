import React from 'react';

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

export default Input;
