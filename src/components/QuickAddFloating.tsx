import React, { useState } from 'react';
import { 
  Plus, Check, Clock, ClipboardList, BookOpen, Sparkles, X, 
  ChevronRight, ChevronLeft, Calendar, Tag, ShieldCheck, Palette, Smile 
} from 'lucide-react';
import { HabitCategory, HabitFrequency, HabitPriority, HabitDifficulty, CommitmentType } from '../types';

interface QuickAddProps {
  onAddHabit: (habit: {
    name: string;
    category: HabitCategory;
    frequency: HabitFrequency;
    duration: number;
    priority: HabitPriority;
    difficulty: HabitDifficulty;
    emoji: string;
    color: string;
  }) => void;
  onAddEvent: (event: {
    name: string;
    type: CommitmentType;
    days: string[];
    startTime: string;
    endTime: string;
  }) => void;
  onAddStudySession: (session: {
    category: string;
    duration: number;
    notes: string;
    focusRating: number;
  }) => void;
  onAddAssignment?: (assignment: {
    title: string;
    subject: string;
    dueDate: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedTime: number;
    type: 'Assignment' | 'Quiz' | 'Test' | 'Project';
  }) => void;
}

export default function QuickAddFloating({ 
  onAddHabit, 
  onAddEvent, 
  onAddStudySession,
  onAddAssignment 
}: QuickAddProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [addingType, setAddingType] = useState<'none' | 'habit' | 'event' | 'study' | 'assignment'>('none');
  const [step, setStep] = useState(1);

  // Unified theme accent colors mapping
  const colorOptions = ['indigo', 'emerald', 'purple', 'orange', 'pink', 'slate'];

  // Categories
  const categories: HabitCategory[] = ['School', 'Health', 'Fitness', 'Reading', 'Personal Growth', 'Creative', 'Custom'];

  // Habit Emoji presets
  const emojiPresets = ['📚', '🏃', '🎾', '🎨', '🧪', '💡', '💧', '🧘', '🍎', '🇬🇧', '🎹', '💻'];

  // --- 1. Habit Wizard State ---
  const [habitName, setHabitName] = useState('');
  const [habitCat, setHabitCat] = useState<HabitCategory>('School');
  const [habitFreq, setHabitFreq] = useState<HabitFrequency>('Daily');
  const [habitDur, setHabitDur] = useState(20);
  const [habitPri, setHabitPri] = useState<HabitPriority>('Medium');
  const [habitDiff, setHabitDiff] = useState<HabitDifficulty>('Medium');
  const [habitEmoji, setHabitEmoji] = useState('📚');
  const [habitColor, setHabitColor] = useState('indigo');

  // --- 2. Event Commitment Wizard State ---
  const [evtName, setEvtName] = useState('');
  const [evtType, setEvtType] = useState<CommitmentType>('homework');
  const [evtDays, setEvtDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [evtStart, setEvtStart] = useState('15:30');
  const [evtEnd, setEvtEnd] = useState('16:30');

  // --- 3. Focused Study Session State ---
  const [studyCat, setStudyCat] = useState('');
  const [studyDur, setStudyDur] = useState(25);
  const [studyNotes, setStudyNotes] = useState('');
  const [studyRating, setStudyRating] = useState(4);

  // --- 4. Assignment State ---
  const [asTitle, setAsTitle] = useState('');
  const [asSubject, setAsSubject] = useState('School');
  const [asDueDate, setAsDueDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [asPriority, setAsPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [asTime, setAsTime] = useState(45);
  const [asType, setAsType] = useState<'Assignment' | 'Quiz' | 'Test' | 'Project'>('Assignment');

  const closeAndReset = () => {
    setIsOpen(false);
    setAddingType('none');
    setStep(1);
    
    // Reset forms
    setHabitName('');
    setEvtName('');
    setStudyCat('');
    setAsTitle('');
  };

  const handleHabitSubmit = () => {
    if (!habitName.trim()) return;
    onAddHabit({
      name: habitName,
      category: habitCat,
      frequency: habitFreq,
      duration: Number(habitDur),
      priority: habitPri,
      difficulty: habitDiff,
      emoji: habitEmoji,
      color: habitColor,
    });
    closeAndReset();
  };

  const handleEventSubmit = () => {
    if (!evtName.trim()) return;
    onAddEvent({
      name: evtName,
      type: evtType,
      days: evtDays,
      startTime: evtStart,
      endTime: evtEnd,
    });
    closeAndReset();
  };

  const handleStudySubmit = () => {
    if (!studyCat.trim()) return;
    onAddStudySession({
      category: studyCat,
      duration: Number(studyDur),
      notes: studyNotes,
      focusRating: studyRating,
    });
    closeAndReset();
  };

  const handleAssignmentSubmit = () => {
    if (!asTitle.trim() || !onAddAssignment) return;
    onAddAssignment({
      title: asTitle,
      subject: asSubject,
      dueDate: asDueDate,
      priority: asPriority,
      estimatedTime: Number(asTime),
      type: asType
    });
    closeAndReset();
  };

  const toggleDay = (day: string) => {
    if (evtDays.includes(day)) {
      setEvtDays(prev => prev.filter(d => d !== day));
    } else {
      setEvtDays(prev => [...prev, day]);
    }
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="fixed bottom-6 right-6 z-49">
      
      {/* Dimmed backdrop overlay */}
      {isOpen && (
        <div 
          onClick={closeAndReset}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-all duration-300 z-48"
        />
      )}

      {/* Primary Floating Add Button */}
      <button
        id="quick-add-trigger-btn"
        onClick={() => {
          if (isOpen) {
            closeAndReset();
          } else {
            setIsOpen(true);
            setAddingType('none');
            setStep(1);
          }
        }}
        className={`pointer-events-auto h-14 w-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 transform active:scale-95 z-50 relative ${
          isOpen 
            ? 'bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 rotate-45' 
            : 'bg-indigo-600 hover:bg-indigo-700 border-2 border-white/20 hover:scale-105'
        }`}
      >
        <Plus className="h-7 w-7 stroke-[3]" />
      </button>

      {/* Step-by-Step Form Container */}
      {isOpen && (
        <div className="absolute bottom-18 right-0 w-85 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 transition-all duration-300 max-h-[82vh] overflow-y-auto mb-2 select-none z-50">
          
          {/* Header block with close button & step tracker */}
          <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-indigo-500 block">
                {addingType === 'none' && '➕ Click to Add'}
                {addingType === 'habit' && '🔁 Step-by-Step Habit'}
                {addingType === 'event' && '🗓️ Step-by-Step Commitment'}
                {addingType === 'assignment' && '📋 Step-by-Step Assignment'}
                {addingType === 'study' && '⏱️ Step-by-Step Study session'}
              </span>
              {addingType !== 'none' && (
                <span className="text-[11px] text-slate-400 font-bold block mt-0.5">
                  {addingType === 'habit' && `Progress: Step ${step} of 4`}
                  {addingType === 'event' && `Progress: Step ${step} of 3`}
                  {addingType === 'assignment' && `Progress: Step ${step} of 3`}
                  {addingType === 'study' && `Progress: Step ${step} of 3`}
                </span>
              )}
            </div>
            <button 
              onClick={closeAndReset}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* ============================================== */}
          {/* STEP 0: SELECTION SCREEN                       */}
          {/* ============================================== */}
          {addingType === 'none' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-semibold mb-4 text-center">
                Select one to begin the guided step wizard:
              </p>
              
              <button
                type="button"
                onClick={() => { setAddingType('habit'); setStep(1); }}
                className="w-full flex items-center justify-between p-3.5 bg-emerald-50/50 hover:bg-emerald-50 dark:bg-emerald-950/10 dark:hover:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/20 rounded-2xl text-left transition active:scale-98"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="h-9 w-9 bg-emerald-500 text-white rounded-xl flex items-center justify-center">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-slate-100">Daily Habit</p>
                    <p className="text-[10px] text-slate-400 font-semibold leading-normal">Setup recurring trackers & level multiplier</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-emerald-500" />
              </button>

              <button
                type="button"
                onClick={() => { setAddingType('event'); setStep(1); }}
                className="w-full flex items-center justify-between p-3.5 bg-blue-50/50 hover:bg-blue-50 dark:bg-blue-950/10 dark:hover:bg-blue-950/25 border border-blue-100 dark:border-blue-900/20 rounded-2xl text-left transition active:scale-98"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="h-9 w-9 bg-blue-500 text-white rounded-xl flex items-center justify-center">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-slate-100">School Commitment / Event</p>
                    <p className="text-[10px] text-slate-400 font-semibold leading-normal">Classes, sports, or clubs schedules</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-blue-500" />
              </button>

              {onAddAssignment && (
                <button
                  type="button"
                  onClick={() => { setAddingType('assignment'); setStep(1); }}
                  className="w-full flex items-center justify-between p-3.5 bg-rose-50/50 hover:bg-rose-50 dark:bg-rose-950/10 dark:hover:bg-rose-950/25 border border-rose-100 dark:border-rose-900/20 rounded-2xl text-left transition active:scale-98"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="h-9 w-9 bg-rose-500 text-white rounded-xl flex items-center justify-center">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100">School Assignment</p>
                      <p className="text-[10px] text-slate-400 font-semibold leading-normal">Tasks, quizzes, or project due dates</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-rose-500" />
                </button>
              )}

              <button
                type="button"
                onClick={() => { setAddingType('study'); setStep(1); }}
                className="w-full flex items-center justify-between p-3.5 bg-purple-50/50 hover:bg-purple-50 dark:bg-purple-950/10 dark:hover:bg-purple-950/25 border border-purple-100 dark:border-purple-900/20 rounded-2xl text-left transition active:scale-98"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="h-9 w-9 bg-purple-500 text-white rounded-xl flex items-center justify-center">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-slate-100">Log Study Session</p>
                    <p className="text-[10px] text-slate-400 font-semibold leading-normal">Instantly save Pomodoro study sprints</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-purple-500" />
              </button>
            </div>
          )}

          {/* ============================================== */}
          {/* FLOW A: HABIT CREATOR (4 STEPS)                */}
          {/* ============================================== */}
          {addingType === 'habit' && (
            <div className="space-y-5">
              
              {/* Step 1: Name and Category */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Habit Title Name
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Read Physics textbook"
                      value={habitName}
                      onChange={(e) => setHabitName(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                      Choose Category
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-850 rounded-xl">
                      {categories.map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setHabitCat(cat)}
                          className={`p-2 rounded-lg text-2xs font-extrabold text-center border transition ${
                            habitCat === cat 
                              ? 'bg-emerald-502/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-black bg-emerald-500/10' 
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Duration */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">ALLOCATED MINUTES PRESET</p>
                    <p className="text-4xl font-black text-slate-800 dark:text-emerald-400 my-2">{habitDur} mins</p>
                  </div>
                  
                  <input 
                    type="range"
                    min="5"
                    max="180"
                    step="5"
                    value={habitDur}
                    onChange={(e) => setHabitDur(Number(e.target.value))}
                    className="w-full accent-emerald-500 my-4"
                  />

                  <div className="grid grid-cols-4 gap-1.5">
                    {[15, 30, 45, 60].map((mins) => (
                      <button
                        type="button"
                        key={mins}
                        onClick={() => setHabitDur(mins)}
                        className={`py-2 rounded-lg text-xs font-black border transition ${
                          habitDur === mins
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-150 text-slate-500'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Frequency & Difficulty */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      FREQUENCY RECURRENCE
                    </label>
                    <select
                      value={habitFreq}
                      onChange={(e) => setHabitFreq(e.target.value as HabitFrequency)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold"
                    >
                      <option value="Daily">Daily Tracker</option>
                      <option value="Weekdays">Weekdays Only</option>
                      <option value="Weekly">Weekly Goal</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                      DIFFICULTY LEVEL EXTRAS
                    </label>
                    <div className="space-y-2">
                      {(['Easy', 'Medium', 'Hard'] as HabitDifficulty[]).map((dif) => (
                        <button
                          type="button"
                          key={dif}
                          onClick={() => setHabitDiff(dif)}
                          className={`w-full p-2.5 rounded-xl border flex justify-between items-center text-xs font-bold transition ${
                            habitDiff === dif
                              ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400'
                              : 'border-slate-150 bg-slate-50 dark:bg-slate-850 text-slate-500'
                          }`}
                        >
                          <span>🛡️ {dif} scale</span>
                          <span className="text-[10px] font-black uppercase text-indigo-500 bg-indigo-100/50 px-2 py-0.5 rounded">
                            {dif === 'Easy' ? '+40 XP' : dif === 'Medium' ? '+80 XP' : '+120 XP'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Visuals & Save */}
              {step === 4 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                      <Smile className="h-3.5 w-3.5 text-indigo-500" />
                      SELECT EMOTE / ICON
                    </label>
                    <div className="flex gap-1.5 overflow-x-auto py-1 bg-slate-50 dark:bg-slate-850 p-2 rounded-xl">
                      {emojiPresets.map((em) => (
                        <button
                          type="button"
                          key={em}
                          onClick={() => setHabitEmoji(em)}
                          className={`text-base p-1.5 rounded-lg border transition shrink-0 ${
                            habitEmoji === em 
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 scale-110' 
                              : 'border-transparent hover:bg-slate-50'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                      <Palette className="h-3.5 w-3.5 text-indigo-500" />
                      CARD ACCENT COLOR
                    </label>
                    <div className="flex items-center gap-3 justify-center bg-slate-50 dark:bg-slate-850 p-3 rounded-xl">
                      {colorOptions.map((col) => {
                        const styleMap: Record<string, string> = {
                          indigo: 'bg-indigo-500',
                          emerald: 'bg-emerald-500',
                          purple: 'bg-purple-500',
                          orange: 'bg-orange-500',
                          pink: 'bg-pink-500',
                          slate: 'bg-slate-500'
                        };
                        return (
                          <button
                            type="button"
                            key={col}
                            onClick={() => setHabitColor(col)}
                            className={`h-6 w-6 rounded-full ${styleMap[col]} relative transition hover:scale-110 shrink-0 ${
                              habitColor === col ? 'ring-2 ring-offset-2 ring-slate-800 dark:ring-offset-slate-900' : ''
                            }`}
                          >
                            {habitColor === col && <Check className="h-3 w-3 text-white absolute inset-0 m-auto" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleHabitSubmit}
                    disabled={!habitName.trim()}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs py-3 rounded-2xl transition shadow-lg mt-4 flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Create Custom Habit</span>
                  </button>
                </div>
              )}

              {/* Buttons strip */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 h-12">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev - 1)}
                    className="flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800 font-bold px-3 py-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : <span />}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev + 1)}
                    disabled={step === 1 && !habitName.trim()}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black px-4 py-2 rounded-xl transition disabled:opacity-50"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

            </div>
          )}

          {/* ============================================== */}
          {/* FLOW B: EVENT COMMITMENT (3 STEPS)             */}
          {/* ============================================== */}
          {addingType === 'event' && (
            <div className="space-y-5">
              
              {/* Step 1: Name and Type */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Event / Class Title
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. AP Seminar, Soccer Gym"
                      value={evtName}
                      onChange={(e) => setEvtName(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                      Event Type
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-850 rounded-xl">
                      {[
                        { type: 'school', label: '🏫 Core Classes' },
                        { type: 'homework', label: '📝 Homework Block' },
                        { type: 'sports', label: '🎾 Sports practice' },
                        { type: 'club', label: '👥 Club / Extra' },
                        { type: 'work', label: '💼 Work Session' },
                        { type: 'other', label: '✨ Other Events' }
                      ].map((evt) => (
                        <button
                          type="button"
                          key={evt.type}
                          onClick={() => setEvtType(evt.type as CommitmentType)}
                          className={`p-2 rounded-lg text-2xs font-extrabold text-left border transition ${
                            evtType === evt.type 
                              ? 'bg-blue-502/10 border-blue-500 text-blue-600 dark:text-blue-400 font-black bg-blue-500/10' 
                              : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500'
                          }`}
                        >
                          {evt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Weekdays Multi-select */}
              {step === 2 && (
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                    SELECT RECURRENCE WEEKDAYS
                  </label>
                  
                  <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-xl space-y-1.5">
                    {daysOfWeek.map((day) => {
                      const selected = evtDays.includes(day);
                      return (
                        <button
                          type="button"
                          key={day}
                          onClick={() => toggleDay(day)}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-bold transition ${
                            selected 
                              ? 'bg-blue-550 text-blue-650 dark:bg-blue-900/30 dark:text-blue-400 font-extrabold scale-101 border-blue-500 border'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent border'
                          }`}
                        >
                          <span>{day}</span>
                          <div className={`h-4.5 w-4.5 bg-white border rounded flex items-center justify-center ${selected ? 'border-blue-500 text-blue-500' : 'border-slate-300'}`}>
                            {selected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Time blocks */}
              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">SELECT SCHEDULE TIME SLOT</p>
                  
                  <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">START TIME</label>
                      <input 
                        type="time" 
                        value={evtStart} 
                        onChange={(e) => setEvtStart(e.target.value)} 
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-extrabold text-slate-800 dark:text-slate-100" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">END TIME</label>
                      <input 
                        type="time" 
                        value={evtEnd} 
                        onChange={(e) => setEvtEnd(e.target.value)} 
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-extrabold text-slate-800 dark:text-slate-100" 
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleEventSubmit}
                    disabled={!evtName.trim() || evtDays.length === 0}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-2xl transition shadow-lg mt-4"
                  >
                    Create Weekly Commitment
                  </button>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 h-12">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev - 1)}
                    className="flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800 font-bold px-3 py-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : <span />}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev + 1)}
                    disabled={(step === 1 && !evtName.trim()) || (step === 2 && evtDays.length === 0)}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black px-4 py-2 rounded-xl transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

            </div>
          )}

          {/* ============================================== */}
          {/* FLOW C: ASSIGNMENT CREATOR (3 STEPS)           */}
          {/* ============================================== */}
          {addingType === 'assignment' && (
            <div className="space-y-5">
              
              {/* Step 1: Assignment details */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Assignment Title
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Read Physics Chapter 3"
                      value={asTitle}
                      onChange={(e) => setAsTitle(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Subject
                    </label>
                    <input 
                      type="text"
                      required
                      value={asSubject}
                      placeholder="Math, English, Science, history"
                      onChange={(e) => setAsSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold mt-1"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Minutes & Priority */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      ESTIMATED MINUTES TO COMPLETE
                    </label>
                    <input 
                      type="number"
                      min="5"
                      max="300"
                      value={asTime}
                      onChange={(e) => setAsTime(Number(e.target.value))}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl text-sm font-extrabold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5 text-rose-500">
                      PRIORITY LEVEL
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Low', 'Medium', 'High'] as const).map((pri) => (
                        <button
                          type="button"
                          key={pri}
                          onClick={() => setAsPriority(pri)}
                          className={`py-2 rounded-lg text-2xs font-extrabold uppercase border text-center transition ${
                            asPriority === pri
                              ? 'bg-rose-500 border-rose-500 text-white font-black scale-102'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-150 dark:border-slate-850 text-slate-500'
                          }`}
                        >
                          {pri}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Due date & Type */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      DUE DATE
                    </label>
                    <input 
                      type="date"
                      value={asDueDate}
                      onChange={(e) => setAsDueDate(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-extrabold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      ASSIGNMENT TYPE
                    </label>
                    <select
                      value={asType}
                      onChange={(e) => setAsType(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-extrabold"
                    >
                      <option value="Assignment">Standard Homework</option>
                      <option value="Quiz">Quiz Exam</option>
                      <option value="Test">Final Exam Test</option>
                      <option value="Project">Class Term Project</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleAssignmentSubmit}
                    disabled={!asTitle.trim()}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black text-xs py-3 rounded-2xl transition shadow-lg mt-4"
                  >
                    Create New Task (+50 XP)
                  </button>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 h-12">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev - 1)}
                    className="flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800 font-bold px-3 py-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : <span />}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev + 1)}
                    disabled={step === 1 && !asTitle.trim()}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black px-4 py-2 rounded-xl transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

            </div>
          )}

          {/* ============================================== */}
          {/* FLOW D: LOG FOCUS STUDY SESSION               */}
          {/* ============================================== */}
          {addingType === 'study' && (
            <div className="space-y-5">
              
              {/* Step 1: Subject categories */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Subject Subject
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. chemistry, Algebra work"
                      value={studyCat}
                      onChange={(e) => setStudyCat(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-850 dark:text-slate-100 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Duration & Focus */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      STUDY DURATION
                    </label>
                    <input 
                      type="number"
                      min="1"
                      max="180"
                      value={studyDur}
                      onChange={(e) => setStudyDur(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-150 rounded-xl text-xs font-black"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-450 uppercase block tracking-wider mb-2">
                      Focus intensity rating
                    </label>
                    <input 
                      type="range"
                      min="1"
                      max="5"
                      value={studyRating}
                      onChange={(e) => setStudyRating(Number(e.target.value))}
                      className="w-full accent-purple-600"
                    />
                    <div className="flex justify-between text-[9px] font-black text-slate-400 mt-1">
                      <span>Low focus</span>
                      <span className="text-purple-500 font-bold">Focus Rating: {studyRating}/5</span>
                      <span>High focus</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Sprint Notes & Save */}
              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Study Summary Notes
                    </label>
                    <textarea 
                      placeholder="Sum up theorems completed or chapters read"
                      value={studyNotes}
                      onChange={(e) => setStudyNotes(e.target.value)}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-850 border border-slate-150 rounded-xl text-xs font-semibold resize-none h-20"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleStudySubmit}
                    disabled={!studyCat.trim()}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-black text-xs py-3 rounded-2xl transition shadow-lg mt-4"
                  >
                    Submit Study Sprint (+150 XP)
                  </button>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 mt-4 h-12">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev - 1)}
                    className="flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800 font-bold px-3 py-1.5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                ) : <span />}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(prev => prev + 1)}
                    disabled={step === 1 && !studyCat.trim()}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-black px-4 py-2 rounded-xl transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
