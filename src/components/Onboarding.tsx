import React, { useState } from 'react';
import { Clock, Check, Sparkles, BookOpen, Dumbbell, Award, ArrowRight, Calendar, ClipboardList, HelpCircle, CheckCircle2, Shield } from 'lucide-react';
import { HabitCategory } from '../types';

interface OnboardingProps {
  onComplete: (data: {
    schoolStart: string;
    schoolEnd: string;
    activities: string[];
    habitsToCreate: Array<{
      name: string;
      category: HabitCategory;
      emoji: string;
      color: string;
      duration: number;
    }>;
  }) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [schoolStart, setSchoolStart] = useState('08:00');
  const [schoolEnd, setSchoolEnd] = useState('15:00');
  
  // Step 2 Activities
  const [selectedActivities, setSelectedActivities] = useState<string[]>(['Sports', 'Clubs']);
  
  // Step 3 Habits Selection
  const [selectedHabitPresets, setSelectedHabitPresets] = useState<string[]>(['h_read', 'h_work', 'h_jog']);

  const activityOptions = [
    { id: 'Sports', label: 'Sports (e.g. Soccer, Tennis, Volleyball)', icon: '⚽' },
    { id: 'Clubs', label: 'Clubs & Student Gov (e.g. Debate, Band)', icon: '👥' },
    { id: 'Work', label: 'Part-time Work / Volunteering', icon: '💼' },
    { id: 'Personal', label: 'Self Learning / Creative Projects', icon: '🎨' },
  ];

  const habitPresets = [
    { id: 'h_read', name: 'Daily Reading', category: 'Reading' as HabitCategory, emoji: '📚', color: 'indigo', duration: 20 },
    { id: 'h_work', name: 'Homework Study Review', category: 'School' as HabitCategory, emoji: '📝', color: 'emerald', duration: 45 },
    { id: 'h_jog', name: 'Exercise & Cardio Workout', category: 'Fitness' as HabitCategory, emoji: '🏃', color: 'orange', duration: 30 },
    { id: 'h_lang', name: 'Language Practice', category: 'Personal Growth' as HabitCategory, emoji: '🗣️', color: 'purple', duration: 15 },
    { id: 'h_water', name: 'Morning Hydration', category: 'Health' as HabitCategory, emoji: '💧', color: 'teal', duration: 5 }
  ];

  const handleToggleActivity = (act: string) => {
    if (selectedActivities.includes(act)) {
      setSelectedActivities(prev => prev.filter(x => x !== act));
    } else {
      setSelectedActivities(prev => [...prev, act]);
    }
  };

  const handleTogglePreset = (id: string) => {
    if (selectedHabitPresets.includes(id)) {
      setSelectedHabitPresets(prev => prev.filter(x => x !== id));
    } else {
      setSelectedHabitPresets(prev => [...prev, id]);
    }
  };

  const executeComplete = () => {
    const finalPresets = habitPresets.filter(preset => selectedHabitPresets.includes(preset.id));
    onComplete({
      schoolStart,
      schoolEnd,
      activities: selectedActivities,
      habitsToCreate: finalPresets.map(p => ({
        name: p.name,
        category: p.category,
        emoji: p.emoji,
        color: p.color,
        duration: p.duration
      }))
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-lg w-full rounded-3xl shadow-2xl overflow-hidden transition-all duration-300">
        
        {/* Onboarding Header */}
        <div className="bg-gradient-to-r from-indigo-650 to-violet-650 p-6 text-white relative">
          <div className="absolute top-0 right-0 h-32 w-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] tracking-widest font-extrabold uppercase bg-white/20 px-3 py-1 rounded-full text-white">
              Step {step} of 5
            </span>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <span 
                  key={i} 
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    step >= i ? 'bg-white scale-110' : 'bg-white/30'
                  }`} 
                />
              ))}
            </div>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">StudentFlow Onboarding</h2>
          <p className="text-indigo-100 text-xs mt-1 font-medium">Let's craft your optimal schedule. Setup takes less than 60 seconds!</p>
        </div>

        {/* Dynamic Screen Content */}
        <div className="p-6 md:p-8 space-y-6">
          
          {/* SCREEN 1: Welcome to StudentFlow */}
          {step === 1 && (
            <div className="space-y-5 text-center py-4">
              <div className="mx-auto h-16 w-16 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 text-indigo-650 dark:text-indigo-400 rounded-3xl flex items-center justify-center shadow-sm">
                <Sparkles className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-905 dark:text-white uppercase tracking-tight">
                  Welcome to StudentFlow
                </h3>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-350 leading-relaxed max-w-sm mx-auto">
                  StudentFlow helps you organize your schedule, track habits, and stay on top of assignments.
                </p>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/20 text-left space-y-3">
                <div className="flex items-start space-x-3 text-xs text-slate-655 dark:text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-indigo-550 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Class Calendar Integration</strong>
                    Block off standard lectures, student groups, and sports activities.
                  </div>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-655 dark:text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-indigo-550 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Smart Routine Auto-Scheduling</strong>
                    Fit morning hydration, study checkins, or workouts inside schedule gaps.
                  </div>
                </div>
                <div className="flex items-start space-x-3 text-xs text-slate-655 dark:text-slate-300">
                  <CheckCircle2 className="h-5 w-5 text-indigo-550 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Focus Metrics and XP</strong>
                    Build consistency streaks and gamified levels for keeping routines on point!
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 2: Add Your Schedule */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="text-indigo-550 dark:text-indigo-400 h-5 w-5 shrink-0" />
                  Add Your Schedule
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 leading-normal">
                  Enter your school hours, activities, and commitments so StudentFlow can build your schedule.
                </p>
              </div>

              {/* Input section */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-slate-450 dark:text-slate-300 uppercase tracking-widest">
                    School Starts At
                  </label>
                  <input
                    type="time"
                    value={schoolStart}
                    onChange={(e) => setSchoolStart(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-700 rounded-xl font-bold text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-slate-450 dark:text-slate-300 uppercase tracking-widest">
                    School Ends At
                  </label>
                  <input
                    type="time"
                    value={schoolEnd}
                    onChange={(e) => setSchoolEnd(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-700 rounded-xl font-bold text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Activity checkboxes */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-extrabold text-slate-450 dark:text-slate-300 uppercase tracking-widest">Select Commitments</span>
                <div className="grid grid-cols-2 gap-2">
                  {activityOptions.map((opt) => {
                    const active = selectedActivities.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleToggleActivity(opt.id)}
                        className={`flex items-center space-x-2.5 p-2 rounded-xl border text-left text-xs font-bold transition-all ${
                          active
                            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-300'
                            : 'border-slate-150 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <span className="text-base shrink-0">{opt.icon}</span>
                        <span className="truncate">{opt.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Beautiful Visual Example Calendar Illustration */}
              <div className="border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950 rounded-2xl p-3.5 shadow-sm">
                <span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 tracking-wider uppercase block mb-1.5">📅 EXAMPLE CALENDAR BLOCK</span>
                <div className="space-y-1.5 select-none opacity-85">
                  <div className="flex items-center space-x-2 text-[10px] bg-slate-205 dark:bg-slate-800 text-slate-700 dark:text-slate-300 p-1.5 px-2.5 rounded-lg border dark:border-slate-700/50">
                    <span className="font-mono text-indigo-400 font-extrabold">08:00 - 15:00</span>
                    <span className="font-black">📚 Core Lectures (Algebra / Chem)</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[10px] bg-indigo-50 dark:bg-indigo-955/35 text-indigo-700 dark:text-indigo-300 p-1.5 px-2.5 rounded-lg border border-indigo-100 dark:border-indigo-900/40">
                    <span className="font-mono font-extrabold">15:30 - 17:00</span>
                    <span className="font-black">⚽ After-school Sports Activity</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 3: Add Your Habits */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardList className="text-indigo-550 dark:text-indigo-400 h-5 w-5 shrink-0" />
                  Add Your Habits
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 leading-normal">
                  Create habits you want to build and we'll help you fit them into your day.
                </p>
              </div>

              {/* Habits list selector */}
              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold text-slate-450 dark:text-slate-300 uppercase tracking-widest text-indigo-505">RECOMMENDED DAILY PRESETS</span>
                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                  {habitPresets.map((preset) => {
                    const active = selectedHabitPresets.includes(preset.id);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleTogglePreset(preset.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-150 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg bg-slate-100 dark:bg-slate-800 p-1 rounded-lg shrink-0">{preset.emoji}</span>
                          <div>
                            <p className="font-extrabold text-xs text-slate-800 dark:text-white">{preset.name}</p>
                            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-400">{preset.duration} mins • {preset.category}</p>
                          </div>
                        </div>

                        <div className={`p-1 rounded-full border ${active ? 'bg-emerald-500 border-transparent text-white' : 'border-slate-300 text-transparent'}`}>
                          <Check className="h-3 w-3 stroke-[4]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 4: View Your Calendar */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="text-indigo-550 dark:text-indigo-400 h-5 w-5 shrink-0" />
                  View Your Calendar
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 leading-normal">
                  Everything is organized in one place so you always know what's next.
                </p>
              </div>

              {/* Sample weekly calendar strip illustration */}
              <div className="border border-slate-205 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 shadow-sm select-none">
                <span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 tracking-wider uppercase block mb-2.5">📅 SAMPLE STUDENT WEEKLY PLAN</span>
                
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, idx) => (
                    <div key={day} className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-2 rounded-xl space-y-2">
                      <span className="text-[9px] font-black text-slate-400 dark:text-slate-400 uppercase">{day}</span>
                      <div className="space-y-1">
                        <span className="h-1 bg-amber-400 block rounded" title="School" />
                        {idx % 2 === 0 && <span className="h-1 bg-indigo-500 block rounded" title="Reading" />}
                        <span className="h-1 bg-emerald-400 block rounded" title="Homework Study" />
                        {idx % 3 === 0 && <span className="h-1 bg-orange-400 block rounded" title="Workout" />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] font-bold text-slate-400 border-t pt-2.5 border-slate-200 dark:border-slate-800">
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded bg-amber-400 block" />
                    <span>School Lectures</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded bg-indigo-500 block" />
                    <span>Habits / Routines</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded bg-emerald-400 block" />
                    <span>Homework Sprints</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 5: You're Ready */}
          {step === 5 && (
            <div className="space-y-6 text-center py-6">
              <div className="mx-auto h-20 w-20 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 rounded-full flex items-center justify-center shadow-lg border border-emerald-100 dark:border-emerald-900 animate-pulse">
                <Check className="h-10 w-10 stroke-[3]" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  You're Ready!
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-350 leading-relaxed max-w-sm mx-auto">
                  Let's build your first schedule. We've compiled your habits & classes into a ready-to-run academic planner interface.
                </p>
              </div>

              <div className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-705 dark:text-indigo-300 text-left rounded-xl p-3.5 border border-indigo-100 dark:border-indigo-900/30 text-[10px] font-semibold space-y-1 leading-normal max-w-sm mx-auto">
                <p>🚀 <strong>Next Action after launching:</strong></p>
                <p>Run the <strong>Guided Walkthrough</strong> to highlight major workspace controls step-by-step!</p>
              </div>
            </div>
          )}

        </div>

        {/* Action Controls Footer */}
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/30">
          <button
            type="button"
            onClick={() => step > 1 && setStep(prev => prev - 1)}
            disabled={step === 1}
            className={`text-xs font-black uppercase tracking-wider px-4 py-2.5 rounded-xl transition ${
              step === 1
                ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                : 'text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white dark:hover:bg-slate-800 hover:bg-slate-100'
            }`}
          >
            Back
          </button>

          {step < 5 ? (
            <button
              onClick={() => setStep(prev => prev + 1)}
              type="button"
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest px-5 py-3 rounded-xl transition shadow-md active:scale-95"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={executeComplete}
              type="button"
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest px-6 py-3 rounded-xl transition shadow-lg hover:shadow-indigo-500/10 active:scale-95"
            >
              <span>Start Using StudentFlow</span>
              <Sparkles className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
