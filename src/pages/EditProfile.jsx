import React, { useState } from 'react';
import { ChevronLeft, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const EditProfile = ({ user, onUpdate }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    weight: user.weight || '',
    location: user.location || 'home',
    equipment: user.equipment || 'none',
    focusArea: user.focusArea || 'none',
    // Keep other fields that shouldn't be lost
    name: user.name,
    goal: user.goal,
    daysPerWeek: user.daysPerWeek
  });

  const update = (field, val) => setFormData(p => ({ ...p, [field]: val }));

  const handleSave = async () => {
    if (!formData.weight) return alert("Weight is required");
    setIsLoading(true);
    await onUpdate(formData);
    setIsLoading(false);
  };

  return (
    <div className="max-w-md mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/profile')} className="!p-2">
          <ChevronLeft />
        </Button>
        <h1 className="text-2xl font-bold text-white">Edit Profile</h1>
      </div>

      <Card>
        <div className="space-y-6">
          <Input 
            label="Current Weight (kg)" 
            type="number" 
            value={formData.weight} 
            onChange={(v) => update('weight', v)} 
            placeholder="75" 
          />

          <Input 
            label="Where do you workout?" 
            value={formData.location} 
            onChange={(v) => update('location', v)}
            options={[
              { label: 'Home', value: 'home' },
              { label: 'Gym', value: 'gym' }
            ]} 
          />

          {formData.location === 'home' && (
            <Input 
              label="Equipment Available" 
              value={formData.equipment} 
              onChange={(v) => update('equipment', v)}
              options={[
                { label: 'None (Bodyweight)', value: 'none' },
                { label: 'Dumbbells', value: 'dumbbells' }
              ]} 
            />
          )}

          <Input 
            label="Focus Area" 
            value={formData.focusArea} 
            onChange={(v) => update('focusArea', v)}
            options={[
              { label: 'Balanced', value: 'none' },
              { label: 'Chest', value: 'chest' },
              { label: 'Arms', value: 'arms' },
              { label: 'Legs', value: 'legs' }
            ]} 
          />

          <Button onClick={handleSave} disabled={isLoading} className="w-full gap-2">
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
            ) : (
              <>
                <Save size={18} /> Save Changes
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default EditProfile;
