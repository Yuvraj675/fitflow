import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const NavItem = ({ icon, label, path }) => {
  const Icon = icon;
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = location.pathname === path;

  return (
    <button
      onClick={() => navigate(path)}
      className={`cursor-pointer flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
        isActive ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
      }`}
    >
      <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
};

export default NavItem;
