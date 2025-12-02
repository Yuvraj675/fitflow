import React from 'react';
import { User, LogOut } from 'lucide-react';
import Button from '../components/Button';

const Profile = ({ user, authUser, onLogout, onEditProfile }) => {
  return (
    <div className="flex items-center justify-center h-[70vh] text-zinc-500 animate-in fade-in zoom-in duration-500">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 bg-zinc-800 rounded-full flex items-center justify-center overflow-hidden border-2 border-zinc-700">
           {authUser.photoURL ? (
             <img src={authUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
           ) : (
             <User size={48} className="opacity-50" />
           )}
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-white mb-1">{user.name}</h2>
        <p className="text-zinc-400 mb-6">{authUser.email}</p>
        
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mb-8">
           <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
              <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Goal</div>
              <div className="text-emerald-400 capitalize font-bold">{user.goal}</div>
           </div>
           <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800">
              <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Focus</div>
              <div className="text-emerald-400 capitalize font-bold">{user.focusArea}</div>
           </div>
        </div>

        <div className="space-y-3">
          <Button variant="secondary" onClick={onEditProfile} className="w-full max-w-xs mx-auto">Edit Profile</Button>
          <Button variant="danger" onClick={onLogout} className="w-full max-w-xs mx-auto flex items-center justify-center gap-2">
            <LogOut size={16} /> Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
