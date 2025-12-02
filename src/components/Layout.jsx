import React from 'react';
import { Outlet } from 'react-router-dom';
import { Activity, Dumbbell, List, Calendar as CalendarIcon, User } from 'lucide-react';
import NavItem from './NavItem';

const Layout = () => {
  // Hide layout for login and onboarding? User requested structure, typically these are separate.
  // App.jsx logic was: LoginView (full screen), Onboarding (full screen), Main App (with Nav).
  // I will handle this by only using Layout for the authenticated routes.

  return (
    <div className="font-sans antialiased text-zinc-100 bg-black min-h-screen selection:bg-emerald-500/30 pb-24 md:pb-0">
      <nav className="fixed md:left-0 md:top-0 md:h-screen md:w-24 w-full bottom-0 bg-zinc-900/80 backdrop-blur-xl border-t md:border-t-0 md:border-r border-zinc-800 z-50 flex md:flex-col items-center justify-around md:justify-center md:gap-8 p-4 md:py-8">
        <div className="hidden md:block absolute top-8 text-emerald-500">
          <Activity size={32} />
        </div>
        <NavItem icon={Dumbbell} label="Workout" path="/" />
        <NavItem icon={List} label="Exercises" path="/exercises" />
        <NavItem icon={CalendarIcon} label="Calendar" path="/calendar" />
        <NavItem icon={User} label="Profile" path="/profile" />
      </nav>

      <main className="md:pl-24 min-h-screen bg-black transition-all duration-300">
        <div className="max-w-7xl mx-auto p-4 md:p-8 w-full">
           {/* Top Bar (Mobile Only) */}
           <div className="md:hidden flex justify-between items-center mb-6">
            <div className="flex items-center gap-2 text-emerald-500 font-bold text-xl"><Activity /> FitFlow</div>
            <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center"><User size={16} /></div>
          </div>
          
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
