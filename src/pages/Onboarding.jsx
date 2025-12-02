import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const Onboarding = ({ onComplete, initialName }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({
    name: initialName || '',
    weight: '',
    goal: 'maintain',
    location: 'home',
    equipment: 'none',
    daysPerWeek: 3,
    focusArea: 'none'
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);
  const update = (field, val) => setData(p => ({ ...p, [field]: val }));

  const finish = async () => {
    if (!data.name || !data.weight) return alert("Please fill in all fields");
    setIsLoading(true);
    await onComplete(data);
    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (step < 5) {
        nextStep();
      } else {
        finish();
      }
    }
  };

  return (
    <div className="min-h-svh flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black" onKeyDown={handleKeyDown}>
      <div className="max-w-md w-full">
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
          ))}
        </div>

        <Card>
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2">Welcome to FitFlow</h1>
                <p className="text-zinc-400">Let's build your perfect routine.</p>
              </div>
              <Input label="What's your name?" value={data.name} onChange={(v) => update('name', v)} placeholder="Alex" />
              <Input label="Current Weight (kg)" type="number" value={data.weight} onChange={(v) => update('weight', v)} placeholder="75" />
              <Button onClick={nextStep} className="w-full">Next <ChevronRight size={18} /></Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Your Goal</h2>
              <Input 
                label="Primary Objective" 
                value={data.goal} 
                onChange={(v) => update('goal', v)}
                options={[
                  { label: 'Lose Fat', value: 'cut' },
                  { label: 'Build Muscle', value: 'bulk' },
                  { label: 'Maintain', value: 'maintain' }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Setup</h2>
              <Input 
                label="Where do you workout?" 
                value={data.location} 
                onChange={(v) => update('location', v)}
                options={[
                  { label: 'Home', value: 'home' },
                  { label: 'Gym', value: 'gym' }
                ]} 
              />
              {data.location === 'home' && (
                <Input 
                  label="Equipment Available" 
                  value={data.equipment} 
                  onChange={(v) => update('equipment', v)}
                  options={[
                    { label: 'None (Bodyweight)', value: 'none' },
                    { label: 'Dumbbells', value: 'dumbbells' }
                  ]} 
                />
              )}
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Focus Area</h2>
              <Input 
                label="Prioritize Muscle Group?" 
                value={data.focusArea} 
                onChange={(v) => update('focusArea', v)}
                options={[
                  { label: 'Balanced', value: 'none' },
                  { label: 'Chest', value: 'chest' },
                  { label: 'Arms', value: 'arms' },
                  { label: 'Legs', value: 'legs' }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={nextStep} className="flex-1">Next</Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white text-center">Commitment</h2>
              <Input 
                label="Days per week" 
                value={data.daysPerWeek} 
                onChange={(v) => update('daysPerWeek', parseInt(v))}
                options={[
                  { label: '3 Days', value: 3 },
                  { label: '4 Days', value: 4 },
                  { label: '5 Days', value: 5 }
                ]} 
              />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={prevStep} className="flex-1">Back</Button>
                <Button onClick={finish} disabled={isLoading} className="flex-1">
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Creating...
                    </div>
                  ) : (
                    "Create Plan"
                  )}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
