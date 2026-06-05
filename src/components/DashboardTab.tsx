import React from 'react';
import { Smile, Clock, Calendar, CheckCircle2, FileText, Check, Award, LayoutDashboard, ChevronRight } from 'lucide-react';
import CalendarPreviewStrip from './CalendarPreviewStrip';
import SmartCoach from './SmartCoach';

interface DashboardTabProps {
  profile: any;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  weekStartDay: 'sunday' | 'monday';
  dailySchedules: Record<string, any[]>;
  commitments: any[];
  assignments: any[];
  setAssignments: React.Dispatch<React.SetStateAction<any[]>>;
  maxActiveStreak: number;
  widgets: any[];
  studySessions: any[];
  gpaGoal: any;
  timerMinutes: number;
  setTimerMinutes: React.Dispatch<React.SetStateAction<number>>;
  timerSeconds: number;
  setTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
  isTimerRunning: boolean;
  setIsTimerRunning: React.Dispatch<React.SetStateAction<boolean>>;
  timerMode: 'study' | 'break';
  setTimerMode: React.Dispatch<React.SetStateAction<'study' | 'break'>>;
  pomodoroCategory: string;
  setPomodoroCategory: React.Dispatch<React.SetStateAction<string>>;
  dashboardLayout: 'simple' | 'student' | 'productivity' | 'advanced';
  handleToggleHabitSlot: (slotId: string) => void;
  handleSmartCoachShorthandAction: (actionType: 'move_reading' | 'add_workout') => void;
  rewardXpPoints: (amount: number, reason: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  selectedDate,
  setSelectedDate,
  weekStartDay,
  dailySchedules,
  commitments,
  assignments,
  setAssignments,
  maxActiveStreak,
  widgets,
  studySessions,
  gpaGoal,
  timerMinutes,
  setTimerMinutes,
  timerSeconds,
  setTimerSeconds,
  isTimerRunning,
  setIsTimerRunning,
  timerMode,
  setTimerMode,
  pomodoroCategory,
  setPomodoroCategory,
  dashboardLayout,
  handleToggleHabitSlot,
  handleSmartCoachShorthandAction,
  rewardXpPoints,
}) => {
  const getDayNameFromDate = (dateStr: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const d = new Date(dateStr + 'T00:00:00');
    return days[d.getDay()];
  };

  const dayName = getDayNameFromDate(selectedDate);
  
  // Current commitments of the selected day
  const dayCommitments = commitments.filter(c => c.days.includes(dayName)).map(c => ({
    id: c.id,
    name: c.name,
    startTime: c.startTime,
    endTime: c.endTime,
    type: c.type,
    itemType: 'commitment' as const,
    completed: false
  }));

  // Scheduled habits of the selected date
  const dayHabitsForItinerary = (dailySchedules[selectedDate] || []).map(h => ({
    id: h.id,
    name: `${h.emoji || '✨'} ${h.habitName}`,
    startTime: h.startTime,
    endTime: h.endTime,
    type: h.category,
    itemType: 'habit' as const,
    completed: h.completed
  }));

  // Combine sorted day itinerary (excluding duplicates or sorted chronologically)
  const sortedDayItinerary = [...dayCommitments, ...dayHabitsForItinerary].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalHabitsCount = dayHabitsForItinerary.length;
  const completedHabitsCount = dayHabitsForItinerary.filter(h => h.completed).length;
  const habitProgressVal = totalHabitsCount > 0 ? Math.round((completedHabitsCount / totalHabitsCount) * 100) : 0;
  
  // Filter next 3-5 incomplete assignments
  const filteredUpcomingAssignments = assignments.filter(as => !as.completed).slice(0, 4);

  // RENDER PRESET VIEW FOR NEW COHESIVE PHILOSOPHY
  const renderPresetView = () => {
    return (
      <div className="space-y-6">
        
        {/* 1. HERO GREETING CARD */}
        <div id="dashboard-hero-banner" className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-indigo-500/30 shadow-xl select-none relative overflow-hidden">
          <div className="absolute top-0 right-0 h-32 w-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-[10px] text-indigo-300 font-extrabold uppercase tracking-widest">TODAY'S MAIN GOAL</p>
              <h1 id="tactile-greeting" className="text-xl md:text-2xl font-black tracking-tight text-white mt-1">
                👋 Welcome back, {profile.name}!
              </h1>
              <p className="text-slate-300 text-xs font-semibold mt-1.5 max-w-xl">
                Keep routines consistent and class targets met. Today is <strong className="text-indigo-300 capitalize">{dayName}</strong>.
              </p>
            </div>

            {/* Simple high contrast scores stats */}
            <div className="flex gap-3 shrink-0">
              <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl px-4 py-2.5 border border-slate-700/80 min-w-[95px] text-center shadow-lg">
                <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">🔥 Streak</p>
                <p className="text-lg font-black text-white mt-0.5">{maxActiveStreak} Days</p>
              </div>
              <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl px-4 py-2.5 border border-slate-700/80 min-w-[95px] text-center shadow-lg">
                <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">🏆 Completion</p>
                <p className="text-lg font-black text-white mt-0.5">{totalHabitsCount > 0 ? `${habitProgressVal}%` : '100%'}</p>
              </div>
            </div>
          </div>

          {/* Habit progress tracking accent bar */}
          {totalHabitsCount > 0 && (
            <div className="mt-5 pt-3.5 border-t border-slate-850">
              <div className="flex justify-between items-center text-xs mb-1 font-bold text-slate-200">
                <span>Today's Habits Completed Checklist</span>
                <span className="font-extrabold text-white">{completedHabitsCount}/{totalHabitsCount} done</span>
              </div>
              <div className="w-full bg-slate-950 h-2 py-0.5 px-0.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${habitProgressVal}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* 2. CALENDAR WEEK STRIP BAR (Visible in 'student' & 'productivity' modes) */}
        {(dashboardLayout === 'student' || dashboardLayout === 'productivity') && (
          <CalendarPreviewStrip 
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            weekStartDay={weekStartDay}
            dailySchedules={dailySchedules}
            commitments={commitments}
          />
        )}

        {/* 3. CORE TWO-COLUMN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT MAIN PANEL: Today's Schedule timeline itinerary */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Schedule Card Container */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm dark:shadow-md dark:shadow-slate-950/40">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-150 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">
                    📅 Today's Active Schedule & Itinerary
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-300 font-semibold mt-0.5">
                    Chronologically mapped student classes, commitments and routines for the selected day.
                  </p>
                </div>
              </div>

              {/* Schedule Listings */}
              {sortedDayItinerary.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto h-12 w-12 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 rounded-2xl flex items-center justify-center border dark:border-indigo-900/30">
                    <Smile className="h-6 w-6" />
                  </div>
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">🎉 High five! Your schedule is clear.</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-350 font-semibold max-w-sm mx-auto">
                    No classes or habits mapped for this day. Click Quick Actions on the side to slot in some items!
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sortedDayItinerary.map((item) => {
                    const isHabitItem = item.itemType === 'habit';
                    const isDone = isHabitItem && item.completed;
                    
                    return (
                      <div 
                        key={item.id}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                          isDone
                            ? 'bg-emerald-50/25 border-emerald-200 dark:bg-emerald-950/10 dark:border-emerald-805 opacity-70'
                            : 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 text-slate-800 dark:text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-3 pr-2 min-w-0">
                          <span className={`block h-7 w-1 rounded-full shrink-0 ${
                            isDone
                              ? 'bg-emerald-500'
                              : isHabitItem ? 'bg-indigo-500' : 'bg-amber-400'
                          }`} />

                          <div className="min-w-0">
                            <p className={`text-xs font-black truncate text-slate-900 dark:text-white ${
                              isDone ? 'line-through text-slate-400 dark:text-slate-500' : ''
                            }`}>
                              {item.name}
                            </p>
                            <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 dark:text-slate-300 font-bold mt-0.5">
                              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <span>{item.startTime} - {item.endTime}</span>
                              <span className="text-[8px] bg-slate-200 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.2 rounded uppercase font-black tracking-wide">
                                {item.itemType}
                              </span>
                            </div>
                          </div>
                        </div>

                        {isHabitItem ? (
                          <button
                            onClick={() => handleToggleHabitSlot(item.id)}
                            className={`px-3 py-1.5 rounded-xl text-2xs font-black uppercase tracking-wider transition ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-350 border dark:border-emerald-800'
                                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300 border dark:border-indigo-900/50'
                            }`}
                          >
                            {isDone ? '✓ Checked' : 'Complete'}
                          </button>
                        ) : (
                          <span className="text-[10px] font-mono font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-955/20 px-2.5 py-1 rounded-lg border dark:border-amber-900/30">
                            Class Block
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* FOCUS ZONE: Pomodoro timer widget */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm dark:shadow-md dark:shadow-slate-950/40 text-slate-800 dark:text-white">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-150 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">
                    ⏱️ Deep Work Focus Zone (Pomodoro)
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-300 font-semibold mt-0.5">
                    Train laser focus with 25m sprints. Completing sprints grants +150 XP.
                  </p>
                </div>
                <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-650 dark:bg-indigo-950/50 dark:text-indigo-350 px-2.5 py-1 rounded-lg border dark:border-indigo-900/40">
                  {timerMode === 'study' ? '🔥 Focus Sprint' : '🔌 Break relaxation'}
                </span>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-6 justify-around py-2">
                
                {/* Circle Clock visualizer */}
                <div className="relative h-32 w-32 flex items-center justify-center shrink-0 bg-slate-50 dark:bg-slate-950 p-2 rounded-full border dark:border-slate-800">
                  <svg className="absolute top-0 left-0 h-full w-full rotate-270 transform">
                    <circle cx="64" cy="64" r="58" strokeWidth="6" stroke="rgba(99, 102, 241, 0.1)" fill="transparent" />
                    <circle 
                      cx="64" cy="64" r="58" strokeWidth="6" 
                      stroke={timerMode === 'study' ? '#4f46e5' : '#10b981'} 
                      fill="transparent" 
                      strokeDasharray="364"
                      strokeDashoffset={364 - (364 * ((timerMinutes * 60 + timerSeconds) / (timerMode === 'study' ? 1500 : 300)))}
                      strokeLinecap="round"
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="text-center">
                    <p className="text-2xl font-mono font-black tracking-tight text-slate-900 dark:text-white">
                      {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                    </p>
                    <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-450 dark:text-slate-400 mt-1">
                      {timerMode === 'study' ? 'STUDY SPRINT' : 'REST TIME'}
                    </p>
                  </div>
                </div>

                {/* Controls Panel */}
                <div className="space-y-4 w-full max-w-xs text-center md:text-left">
                  <div>
                    <label className="text-[9px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-widest block mb-1">Actively Focusing On:</label>
                    <input 
                      type="text"
                      value={pomodoroCategory}
                      onChange={(e) => setPomodoroCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-black text-indigo-650 dark:text-indigo-300 uppercase tracking-wider focus:outline-none focus:ring-1 focus:ring-indigo-505"
                      placeholder="e.g. Science worksheet study"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsTimerRunning(prev => !prev)}
                      type="button"
                      className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                        isTimerRunning
                          ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm border border-transparent'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm border border-transparent'
                      }`}
                    >
                      {isTimerRunning ? '⏸ Pause' : '▶ Start'}
                    </button>
                    <button
                      onClick={() => {
                        setIsTimerRunning(false);
                        setTimerMinutes(timerMode === 'study' ? 25 : 5);
                        setTimerSeconds(0);
                      }}
                      type="button"
                      className="px-3 py-2.5 bg-slate-55 border border-slate-201 dark:border-slate-750 dark:bg-slate-800 dark:text-white hover:bg-slate-100 rounded-xl text-xs font-black uppercase transition"
                      title="Reset clock"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="flex justify-around text-[10px] text-slate-500 dark:text-slate-305 font-black select-none pt-1">
                    <button 
                      type="button"
                      onClick={() => {
                        setIsTimerRunning(false);
                        setTimerMode('study');
                        setTimerMinutes(25);
                        setTimerSeconds(0);
                      }}
                      className={`hover:underline ${timerMode === 'study' ? 'text-indigo-600 dark:text-indigo-400' : ''}`}
                    >
                      Focus (25m)
                    </button>
                    <span className="text-slate-300 dark:text-slate-800">|</span>
                    <button 
                      type="button"
                      onClick={() => {
                        setIsTimerRunning(false);
                        setTimerMode('break');
                        setTimerMinutes(5);
                        setTimerSeconds(0);
                      }}
                      className={`hover:underline ${timerMode === 'break' ? 'text-emerald-500' : ''}`}
                    >
                      Break (5m)
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* RIGHT SIDE PANEL */}
          <div className="space-y-6">
            
            {/* Panel 1: Hand-friendly tactile navigation shortcuts */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm dark:shadow-md dark:shadow-slate-950/40">
              <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest block mb-3">
                ⚡ Quick Student Actions
              </h4>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => {
                    const btn = document.getElementById('floating-plus-trigger-btn');
                    if (btn) btn.click();
                  }}
                  className="w-full flex items-center justify-between text-left p-3 rounded-2xl bg-slate-50/50 hover:bg-indigo-50/40 border border-slate-150 dark:border-slate-800/80 hover:border-indigo-200 dark:hover:border-indigo-900/60 transition group text-slate-800 dark:text-white"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="h-8 w-8 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300 rounded-xl flex items-center justify-center shrink-0">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 dark:text-slate-100">Add Class Schedule</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-300 leading-normal mt-0.5">Lecture hours, study clusters.</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                </button>

                <button
                  onClick={() => {
                    const btn = document.getElementById('floating-plus-trigger-btn');
                    if (btn) btn.click();
                  }}
                  className="w-full flex items-center justify-between text-left p-3 rounded-2xl bg-slate-50/50 hover:bg-emerald-50/40 border border-slate-150 dark:border-slate-800/80 hover:border-emerald-250 dark:hover:border-emerald-900/60 transition group text-slate-800 dark:text-white"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="h-8 w-8 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300 rounded-xl flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 dark:text-slate-100">Register Habits / Routine</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-300 leading-normal mt-0.5">Hydration, study crams, fitness.</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                </button>

                <button
                  onClick={() => {
                    const btn = document.getElementById('floating-plus-trigger-btn');
                    if (btn) btn.click();
                  }}
                  className="w-full flex items-center justify-between text-left p-3 rounded-2xl bg-slate-50/50 hover:bg-rose-50/40 border border-slate-150 dark:border-slate-800/80 hover:border-rose-200 dark:hover:border-rose-900/60 transition group text-slate-800 dark:text-white"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="h-8 w-8 bg-rose-50 text-rose-600 dark:bg-rose-955/50 dark:text-rose-300 rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 dark:text-slate-100">Add New Homework Task</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-300 leading-normal mt-0.5">Calibrate school assignments in one tap.</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                </button>
              </div>
            </div>

            {/* Panel 2: Today's Habits checklist */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm dark:shadow-md dark:shadow-slate-950/40">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest block">
                  ✅ Today's Habits checklist
                </h4>
                <span className="text-[9px] font-black text-slate-700 dark:text-slate-205 bg-slate-100 dark:bg-slate-800 border dark:border-slate-705 px-2 py-0.5 rounded-lg">
                  {completedHabitsCount}/{totalHabitsCount}
                </span>
              </div>

              {dayHabitsForItinerary.length === 0 ? (
                <div className="py-4 text-center">
                  <p className="text-[10px] text-slate-400 dark:text-slate-400 font-bold">No routines mapped on this {dayName}.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {dayHabitsForItinerary.map((hab) => (
                    <button
                      key={hab.id}
                      onClick={() => handleToggleHabitSlot(hab.id)}
                      className={`w-full flex items-center justify-between p-2.5 px-3 rounded-xl border text-left text-xs font-black transition ${
                        hab.completed
                          ? 'bg-emerald-50/30 border-emerald-250 text-slate-405 line-through dark:bg-emerald-950/20 dark:text-slate-500 font-normal'
                          : 'bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-950/50 dark:hover:bg-slate-800 border-slate-150 dark:border-slate-800 text-slate-800 dark:text-white'
                      }`}
                    >
                      <span className="truncate">{hab.name}</span>
                      <span className={`block h-2.5 w-2.5 rounded-full shrink-0 ${hab.completed ? 'bg-emerald-550' : 'bg-indigo-400'}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Panel 3: Pending Upcoming Assignments */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 shadow-sm dark:shadow-md dark:shadow-slate-950/40">
              <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest block mb-3">
                📚 Pending Assignments
              </h4>

              {filteredUpcomingAssignments.length === 0 ? (
                <div className="py-6 text-center text-slate-400">
                  <p className="text-[10px] font-black uppercase text-emerald-555 mb-1">🎉 ALL HOMEWORK DONE!</p>
                  <p className="text-[9px] font-semibold text-slate-400 mt-1">Excellent student accountability!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredUpcomingAssignments.map((as) => (
                    <div 
                      key={as.id} 
                      className="p-3 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-150 dark:border-slate-800 rounded-2xl flex flex-col gap-1 select-none text-slate-850 dark:text-white"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[140px]">
                          {as.title}
                        </p>
                        <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded shrink-0 ${
                          as.priority === 'High' 
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-955/30 dark:text-rose-400 border dark:border-rose-900/30' 
                            : as.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-955/35 dark:text-amber-400 border dark:border-amber-900/30'
                            : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-955/35 dark:text-emerald-400'
                        }`}>
                          {as.priority}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-150 dark:border-slate-800/80">
                        <span className="text-[9px] text-slate-500 dark:text-slate-300 font-bold">Due: {as.dueDate} ({as.subject})</span>
                        <button
                          onClick={() => {
                            setAssignments(prev => prev.map(a => a.id === as.id ? { ...a, completed: true } : a));
                            rewardXpPoints(50, 'Finished school assignment task!');
                          }}
                          className="text-[9px] text-indigo-600 dark:text-indigo-400 font-black uppercase hover:underline"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Productivity Mode Workload Balance Graphs */}
            {dashboardLayout === 'productivity' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-700 p-5 rounded-3xl shadow-sm dark:shadow-md dark:shadow-slate-950/40 space-y-4 text-slate-800 dark:text-white animate-fade-in">
                <div className="border-b dark:border-slate-800 pb-2">
                  <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest block">
                    📊 Balanced Syllabus GPA target
                  </h4>
                </div>
                <div>
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span>Syllabus Target</span>
                    <span className="font-extrabold text-indigo-650 dark:text-indigo-400">{gpaGoal.currentGpa} / {gpaGoal.targetGpa} Goal</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-950/60 h-2 rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className="h-full bg-indigo-505 rounded-full"
                      style={{ width: '80%' }}
                    />
                  </div>
                </div>

                {/* Recent history logs */}
                <div className="pt-2">
                  <h5 className="text-[9px] font-extrabold text-slate-510 dark:text-slate-300 uppercase tracking-widest mb-1.5">Logged Study review blocks</h5>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto w-full">
                    {studySessions.slice(0, 3).map((ss) => (
                      <div key={ss.id} className="p-2 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800 text-[9px] flex justify-between items-center text-slate-800 dark:text-white">
                        <span className="font-bold truncate max-w-[130px]">{ss.category} review</span>
                        <span className="text-slate-500 dark:text-slate-300 font-bold font-mono shrink-0">{ss.duration}m</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    );
  };

  // If Advanced is active, fall back to historical customized widget layout
  if (dashboardLayout === 'advanced') {
    return (
      <div className="space-y-6">
        
        {/* ADVANCED BANNER */}
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-b border-indigo-500/20 shadow-xl select-none relative">
          <div className="flex justify-between items-center animate-fade-in">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-white">⚙️ Advanced Custom Workspace</h1>
              <p className="text-indigo-200/80 text-xs font-semibold mt-1">Reframe, sort and resize customized dashboard block structures manually.</p>
            </div>
            <span className="text-[9px] uppercase font-mono font-black text-indigo-300 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">Advanced</span>
          </div>
        </div>

        {/* Legacy Bento widgets loop based on sorting */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Schedule columns */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-3xl p-6 shadow-sm dark:shadow-md dark:shadow-slate-950/40">
              <div className="flex justify-between items-center mb-5 pb-3 border-b dark:border-slate-800">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">📅 Active Advanced Today's Schedule Map</h4>
              </div>
              
              {sortedDayItinerary.length === 0 ? (
                <p className="text-center text-xs py-10 font-bold text-slate-400">Clear calendar itinerary.</p>
              ) : (
                <div className="space-y-2">
                  {sortedDayItinerary.map((item) => (
                    <div key={item.id} className="p-3 border rounded-xl flex items-center justify-between border-slate-150 dark:border-slate-800 bg-slate-55/40 dark:bg-slate-950/40">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-200">{item.name} ({item.startTime})</span>
                      {item.itemType === 'habit' && (
                        <button onClick={() => handleToggleHabitSlot(item.id)} className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 border dark:border-indigo-850 font-extrabold rounded-lg text-2xs text-indigo-650 dark:text-indigo-300">
                          {item.completed ? '✓ Done' : 'Toggle Done'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right side widgets placeholder logic */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-3xl p-5 shadow-sm dark:shadow-md dark:shadow-slate-950/40 space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Customized widgets visible listing:</h4>
              {widgets.filter(w => w.visible).sort((a,b) => a.order - b.order).map((widget) => (
                <div key={widget.id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100">{widget.title}</span>
                  <span className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-indigo-400 px-2 py-0.5 rounded font-mono font-black">ACTIVE</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    );
  }

  // Force preset rendering model by default
  return (
    <div className="space-y-6">
      {renderPresetView()}
      
      {/* Smart Assistant Section */}
      <div className="space-y-4 select-none">
        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">🤖 Smart Student AI Assistant</h3>
        <SmartCoach 
          streakDays={maxActiveStreak}
          onSuggestAction={handleSmartCoachShorthandAction} 
        />
      </div>
    </div>
  );
};
