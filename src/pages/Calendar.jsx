import React, { useState, useMemo } from 'react';
import { CheckCircle2, Edit3, ChevronLeft, ChevronRight, GripHorizontal, Move, Dumbbell } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import RoutineModal from '../components/RoutineModal';
import { getDateFormat } from '../utils/helpers';

const Calendar = ({ schedule, overrides, onUpdateOverrides, history = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [dragSource, setDragSource] = useState(null); // { day, workout }
  const [selectedDay, setSelectedDay] = useState(null); // { dateString, workout }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let startDay = firstDay.getDay() - 1;
    if (startDay === -1) startDay = 6;

    const weeks = [];
    let currentWeek = Array(7).fill(null);
    let currentDayIndex = startDay;

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek[currentDayIndex] = day;
      currentDayIndex++;
      if (currentDayIndex === 7) {
        weeks.push(currentWeek);
        currentWeek = Array(7).fill(null);
        currentDayIndex = 0;
      }
    }
    if (currentWeek.some(d => d !== null)) weeks.push(currentWeek);
    return weeks;
  }, [currentDate]);

  // Helper to construct unique date key
  const getDateKey = (day) => {
    if (!day) return null;
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return getDateFormat(d);
  };

  const getWorkoutForDay = (dayNum) => {
    if (!dayNum) return null;
    const dateKey = getDateKey(dayNum);
    
    // Return override if exists
    if (overrides[dateKey]) return overrides[dateKey];

    // Fallback to default schedule
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNum);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    return schedule.schedule[dayName];
  };
  
  const isDayCompleted = (day) => {
    if (!day) return false;
    const dateKey = getDateKey(day);
    return history.some(h => {
      // Handle both full ISO strings and YYYY-MM-DD strings if mixed
      const hDate = h.date.includes('T') ? h.date.split('T')[0] : h.date;
      return hDate === dateKey;
    });
  };

  // --- Drag & Drop Handlers ---

  const handleDragStart = (e, day, workout) => {
    if (!isEditing || !workout) return;
    setDragSource({ day, workout, dateKey: getDateKey(day) });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(workout));
  };

  const handleDragOver = (e) => {
    if (!isEditing) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetDay) => {
    if (!isEditing || !dragSource) return;
    e.preventDefault();

    const targetDateKey = getDateKey(targetDay);
    const targetWorkout = getWorkoutForDay(targetDay);

    // Swap Logic
    onUpdateOverrides(prev => ({
      ...prev,
      [targetDateKey]: dragSource.workout,
      [dragSource.dateKey]: targetWorkout || { title: "Rest Day", type: "Rest", exercises: [] }
    }));

    setDragSource(null);
  };

  const handleDayClick = (day, workout) => {
    if (isEditing) return; // Don't open modal while editing
    // Safe date creation for display string
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDay({ 
      date: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), 
      workout 
    });
  };

  const monthYearString = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white capitalize">{monthYearString}</h2>
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsEditing(!isEditing)} 
            className={`!text-xs gap-2 transition-all ${isEditing ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-zinc-800 text-zinc-300'}`}
          >
            {isEditing ? <CheckCircle2 size={14}/> : <Edit3 size={14}/>}
            {isEditing ? 'Done' : 'Modify Plan'}
          </Button>
          <div className="flex gap-1 ml-2">
            <Button onClick={prevMonth} variant="secondary" className="!p-2"><ChevronLeft size={20} /></Button>
            <Button onClick={nextMonth} variant="secondary" className="!p-2"><ChevronRight size={20} /></Button>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="bg-orange-500/10 border border-orange-500/30 text-orange-200 p-3 rounded-xl text-sm flex items-center gap-2 animate-in fade-in">
          <GripHorizontal size={18}/> Drag any session to another day to swap them.
        </div>
      )}

      {/* Added overflow-x-auto wrapper for mobile responsiveness */}
      <Card className="!p-0 overflow-hidden bg-zinc-900/50 select-none">
        <div className="md:overflow-x-auto">
          <div className="w-full md:min-w-[800px]">
            <div className="grid grid-cols-7 border-b border-zinc-800 bg-zinc-900">
              {days.map(d => (
                <div key={d} className="p-1.5 md:p-4 text-center text-[9px] md:text-sm font-semibold text-zinc-500 uppercase tracking-wider">
                  {d.slice(0, 3)}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 bg-zinc-800/50 gap-px border-l border-zinc-800">
              {calendarData.map((week, wIdx) => (
                <React.Fragment key={wIdx}>
                  {week.map((day, dIdx) => {
                    const workout = getWorkoutForDay(day);
                    const isRest = workout?.type === 'Rest';
                    const hasWorkout = workout && !isRest;
                    const completed = isDayCompleted(day);
                    
                    return (
                      <div 
                        key={dIdx} 
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, day)}
                        onClick={() => day && handleDayClick(day, workout)}
                        className={`min-h-[85px] md:min-h-[140px] bg-zinc-900 p-0.5 md:p-3 transition-colors relative group 
                          ${day ? 'hover:bg-zinc-800/80 cursor-pointer' : ''}
                          ${isEditing && day ? 'border-2 border-dashed border-zinc-700 hover:border-orange-500/50' : ''}
                        `}
                      >
                        {day && (
                          <>
                            <div className="flex justify-between items-start px-1 pt-0.5 md:px-0 md:pt-0">
                               <span className={`text-[9px] md:text-sm font-medium ${hasWorkout ? 'text-white' : 'text-zinc-600'}`}>{day}</span>
                               {completed && <CheckCircle2 className="text-emerald-500 w-2.5 h-2.5 md:w-4 md:h-4" />}
                            </div>
                            
                            {workout && (
                              <div 
                                draggable={isEditing}
                                onDragStart={(e) => handleDragStart(e, day, workout)}
                                className={`mt-0.5 md:mt-2 p-0.5 md:p-3 rounded md:rounded-xl text-[8px] md:text-xs border shadow-sm transition-transform active:scale-95
                                  ${isEditing ? 'cursor-grab active:cursor-grabbing' : ''}
                                  ${hasWorkout 
                                    ? (completed ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400')
                                    : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                                  }`}
                              >
                                <div className="font-bold truncate leading-tight">{workout.title}</div>
                                {!isRest && (
                                  <div className="opacity-80 flex items-center gap-1 hidden md:flex">
                                    <Dumbbell size={10}/> {workout.exercises.length} Exercises
                                  </div>
                                )}
                                {isEditing && (
                                  <div className="absolute top-2 right-2 text-zinc-500 opacity-50 hidden md:block">
                                    <Move size={12}/>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <RoutineModal 
        workout={selectedDay?.workout} 
        date={selectedDay?.date} 
        onClose={() => setSelectedDay(null)} 
      />
    </div>
  );
};

export default Calendar;
