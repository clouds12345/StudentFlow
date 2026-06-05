import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, Clock, Sparkles, Plus, Trash2, Edit2, 
  ChevronLeft, ChevronRight, Check, AlertTriangle, CloudRain, 
  HelpCircle, RefreshCw, Layers, CheckSquare, Info, ShieldAlert,
  Sliders, CalendarDays
} from 'lucide-react';
import { 
  Habit, Commitment, ScheduledHabit, Exam, ThemeAccent, 
  CommitmentType, HabitCategory, Assignment
} from '../types';

interface CalendarHubProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  commitments: Commitment[];
  setCommitments: React.Dispatch<React.SetStateAction<Commitment[]>>;
  dailySchedules: Record<string, ScheduledHabit[]>;
  setDailySchedules: React.Dispatch<React.SetStateAction<Record<string, ScheduledHabit[]>>>;
  habits: Habit[];
  exams: Exam[];
  setExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  accentTheme: ThemeAccent;
  rewardXpPoints: (amount: number, reason: string) => void;
  fontSize: 'small' | 'medium' | 'large';
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
}

export default function CalendarHub({
  selectedDate,
  setSelectedDate,
  commitments,
  setCommitments,
  dailySchedules,
  setDailySchedules,
  habits,
  exams,
  setExams,
  accentTheme,
  rewardXpPoints,
  fontSize,
  setFontSize,
  assignments,
  setAssignments
}: CalendarHubProps) {
  // Navigation View
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('week');

  useEffect(() => {
    localStorage.setItem('fs_font_size', fontSize);
  }, [fontSize]);

  // Modals / Dropdowns
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'linking' | 'completed'>('idle');
  const [syncProvider, setSyncProvider] = useState<'google' | 'outlook' | 'apple'>('google');

  // New Event Form State
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventType, setNewEventType] = useState<CommitmentType>('school');
  const [newEventStartTime, setNewEventStartTime] = useState('16:00');
  const [newEventEndTime, setNewEventEndTime] = useState('17:00');
  const [newEventDay, setNewEventDay] = useState('Tuesday');

  // New Assignment Form State
  const [newAsTitle, setNewAsTitle] = useState('');
  const [newAsSubject, setNewAsSubject] = useState('Math');
  const [newAsDate, setNewAsDate] = useState('2026-06-02');
  const [newAsPriority, setNewAsPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newAsTime, setNewAsTime] = useState('45');
  const [newAsType, setNewAsType] = useState<'Assignment' | 'Quiz' | 'Test' | 'Project'>('Assignment');

  // Edit Scheduled Habit Modal State
  const [selectedEditItem, setSelectedEditItem] = useState<{ id: string; type: 'commitment' | 'habit'; title: string; startTime: string; endTime: string } | null>(null);

  // Helper dictionary mapping days of week to YYYY-MM-DD for selected week of June 1st - June 7th 2026
  const weekDays = [
    { dayName: 'Monday', dateStr: '2026-06-01' },
    { dayName: 'Tuesday', dateStr: '2026-06-02' },
    { dayName: 'Wednesday', dateStr: '2026-06-03' },
    { dayName: 'Thursday', dateStr: '2026-06-04' },
    { dayName: 'Friday', dateStr: '2026-06-05' },
    { dayName: 'Saturday', dateStr: '2026-06-06' },
    { dayName: 'Sunday', dateStr: '2026-06-07' },
  ];

  const getDayNameFromDate = (dateStr: string) => {
    const found = weekDays.find(wd => wd.dateStr === dateStr);
    return found ? found.dayName : 'Tuesday';
  };

  // Compute stats for workload per day relative to standard thresholds
  // Score = Count of events + habits scheduled + remaining high/med assignments due
  const calculateWorkload = (dateStr: string) => {
    const dailySlots = dailySchedules[dateStr] || [];
    const dayName = getDayNameFromDate(dateStr);
    const dayCommitments = commitments.filter(c => c.days.includes(dayName));
    const dayAssignments = assignments.filter(as => as.dueDate === dateStr && !as.completed);
    
    const count = dailySlots.length + dayCommitments.length + dayAssignments.length;
    if (count >= 5) return { status: 'Heavy', color: 'text-red-500 bg-red-50 dark:bg-red-950/20 border-red-200', icon: '🔴' };
    if (count >= 3) return { status: 'Medium', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200', icon: '🟡' };
    return { status: 'Light', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200', icon: '🟢' };
  };

  // Detect open free periods during the standard student waking block (8:00 AM - 10:00 PM)
  const getFreeTimeBlocks = (dateStr: string) => {
    const dayName = getDayNameFromDate(dateStr);
    
    // Combine commitments and scheduled habits for timeline
    const busyPeriods: Array<{ start: number; end: number; name: string }> = [];
    
    commitments.filter(c => c.days.includes(dayName)).forEach(c => {
      const [sh, sm] = c.startTime.split(':').map(Number);
      const [eh, em] = c.endTime.split(':').map(Number);
      busyPeriods.push({ start: sh + sm/60, end: eh + em/60, name: c.name });
    });

    (dailySchedules[dateStr] || []).forEach(h => {
      const [sh, sm] = h.startTime.split(':').map(Number);
      const [eh, em] = h.endTime.split(':').map(Number);
      busyPeriods.push({ start: sh + sm/60, end: eh + em/60, name: h.habitName });
    });

    // Sort periods by start time
    busyPeriods.sort((a, b) => a.start - b.start);

    // Merge overlapping blocks
    const mergedBusy: Array<{ start: number; end: number }> = [];
    for (const block of busyPeriods) {
      if (mergedBusy.length === 0) {
        mergedBusy.push({ start: block.start, end: block.end });
      } else {
        const last = mergedBusy[mergedBusy.length - 1];
        if (block.start < last.end) {
          last.end = Math.max(last.end, block.end);
        } else {
          mergedBusy.push({ start: block.start, end: block.end });
        }
      }
    }

    // Find gaps between 08:00 (8) and 21:00 (21)
    const startHour = 8;
    const endHour = 21;
    const freeGaps: Array<{ start: string; end: string; durationMins: number }> = [];
    
    let currentCursor = startHour;

    for (const busy of mergedBusy) {
      if (busy.start > currentCursor) {
        const gap = busy.start - currentCursor;
        if (gap >= 0.5) { // At least 30 minutes free
          const sMin = Math.round((currentCursor % 1) * 60);
          const sHr = Math.floor(currentCursor);
          const eMin = Math.round((busy.start % 1) * 60);
          const eHr = Math.floor(busy.start);
          
          freeGaps.push({
            start: `${String(sHr).padStart(2, '0')}:${String(sMin).padStart(2, '0')}`,
            end: `${String(eHr).padStart(2, '0')}:${String(eMin).padStart(2, '0')}`,
            durationMins: Math.round(gap * 60)
          });
        }
      }
      currentCursor = Math.max(currentCursor, busy.end);
    }

    if (currentCursor < endHour) {
      const gap = endHour - currentCursor;
      if (gap >= 0.5) {
        const sMin = Math.round((currentCursor % 1) * 60);
        const sHr = Math.floor(currentCursor);
        
        freeGaps.push({
          start: `${String(sHr).padStart(2, '0')}:${String(sMin).padStart(2, '0')}`,
          end: `${endHour}:00`,
          durationMins: Math.round(gap * 60)
        });
      }
    }

    return freeGaps;
  };

  // Add custom commitments
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newCommit: Commitment = {
      id: 'cmt_' + Date.now(),
      name: newEventTitle,
      type: newEventType,
      days: [newEventDay],
      startTime: newEventStartTime,
      endTime: newEventEndTime
    };

    setCommitments(prev => [...prev, newCommit]);
    rewardXpPoints(75, `Created ${newEventTitle} Event`);
    setShowAddEventModal(false);
    setNewEventTitle('');
  };

  // Add assignments
  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsTitle.trim()) return;

    const newAs: Assignment = {
      id: 'as_' + Date.now(),
      title: newAsTitle,
      subject: newAsSubject,
      dueDate: newAsDate,
      priority: newAsPriority,
      estimatedTime: Number(newAsTime) || 30,
      type: newAsType,
      completed: false
    };

    setAssignments(prev => [...prev, newAs]);
    rewardXpPoints(50, `Added assignment: ${newAsTitle}`);
    setShowAddAssignmentModal(false);
    setNewAsTitle('');
  };

  // Edit / Resize event time blocks
  const handleSaveBlockEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditItem) return;

    const { id, type, title, startTime, endTime } = selectedEditItem;

    if (type === 'commitment') {
      setCommitments(prev => prev.map(c => c.id === id ? { ...c, name: title, startTime, endTime } : c));
    } else {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const duration = (eh * 60 + em) - (sh * 60 + sm);

      setDailySchedules(prev => {
        const slots = prev[selectedDate] || [];
        return {
          ...prev,
          [selectedDate]: slots.map(s => s.id === id ? { ...s, habitName: title, startTime, endTime, duration: Math.max(5, duration) } : s)
        };
      });
    }

    rewardXpPoints(20, 'Adjusted schedule timeline block');
    setSelectedEditItem(null);
  };

  // Nudge schedule item up/down to adjust times or increase/decrease block size
  const nudgeBlockTime = (id: string, type: 'commitment' | 'habit', changeMins: number) => {
    if (type === 'commitment') {
      setCommitments(prev => prev.map(c => {
        if (c.id === id) {
          const [sh, sm] = c.startTime.split(':').map(Number);
          const [eh, em] = c.endTime.split(':').map(Number);
          
          let newSh = sh;
          let newSm = sm + changeMins;
          if (newSm >= 60) { newSh += 1; newSm -= 60; }
          if (newSm < 0) { newSh -= 1; newSm += 60; }

          let newEh = eh;
          let newEm = em + changeMins;
          if (newEm >= 60) { newEh += 1; newEm -= 60; }
          if (newEm < 0) { newEh -= 1; newEm += 60; }

          const formatTime = (h: number, m: number) => `${String(Math.min(23, Math.max(0, h))).padStart(2, '0')}:${String(Math.min(59, Math.max(0, m))).padStart(2, '0')}`;
          
          return {
            ...c,
            startTime: formatTime(newSh, newSm),
            endTime: formatTime(newEh, newEm)
          };
        }
        return c;
      }));
    } else {
      setDailySchedules(prev => {
        const slots = prev[selectedDate] || [];
        const updated = slots.map(s => {
          if (s.id === id) {
            const [sh, sm] = s.startTime.split(':').map(Number);
            const [eh, em] = s.endTime.split(':').map(Number);

            let newSh = sh;
            let newSm = sm + changeMins;
            if (newSm >= 60) { newSh += 1; newSm -= 60; }
            if (newSm < 0) { newSh -= 1; newSm += 60; }

            let newEh = eh;
            let newEm = em + changeMins;
            if (newEm >= 60) { newEh += 1; newEm -= 60; }
            if (newEm < 0) { newEh -= 1; newEm += 60; }

            const formatTime = (h: number, m: number) => `${String(Math.min(23, Math.max(0, h))).padStart(2, '0')}:${String(Math.min(59, Math.max(0, m))).padStart(2, '0')}`;
            
            return {
              ...s,
              startTime: formatTime(newSh, newSm),
              endTime: formatTime(newEh, newEm)
            };
          }
          return s;
        });
        return { ...prev, [selectedDate]: updated };
      });
    }
  };

  // Mock schedule auto import sync for google/outlook/apple calendars
  const triggerMockCalendarSync = () => {
    setSyncStatus('linking');
    setTimeout(() => {
      // Create imported commitments
      const googleImport: Commitment[] = [
        { id: 'g_sync_1', name: 'Math Tutoring (Google Calendar)', type: 'school', days: ['Monday', 'Wednesday'], startTime: '15:15', endTime: '16:00' },
        { id: 'g_sync_2', name: 'AP Calculus Study Cohort', type: 'homework', days: ['Thursday'], startTime: '17:00', endTime: '18:15' },
        { id: 'g_sync_3', name: 'School Band Audition', type: 'club', days: ['Friday'], startTime: '15:30', endTime: '16:30' },
      ];

      setCommitments(prev => {
        // filter existing synced so we don't duplicate
        const filtered = prev.filter(c => !c.id.startsWith('g_sync_'));
        return [...filtered, ...googleImport];
      });

      rewardXpPoints(150, 'Synced Google student calendars');
      setSyncStatus('completed');
    }, 2000);
  };

  // Get active items on selected day
  const getActiveTimelineItems = () => {
    const dayName = getDayNameFromDate(selectedDate);
    const dayCommitments = commitments.filter(c => c.days.includes(dayName));
    const dayHabits = dailySchedules[selectedDate] || [];

    // Map to a common block format
    const blocks = [
      ...dayCommitments.map(c => ({
        id: c.id,
        type: 'commitment' as const,
        title: c.name,
        startTime: c.startTime,
        endTime: c.endTime,
        category: c.type === 'school' ? '🔵 School' : c.type === 'sports' ? '🟠 Sports' : c.type === 'club' ? '🟣 Clubs' : '🔵 school',
        colorClass: c.type === 'school' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200' : 
                    c.type === 'sports' ? 'bg-orange-100 text-orange-850 dark:bg-orange-950/40 dark:text-orange-300 border-orange-200' : 
                    c.type === 'club' ? 'bg-purple-100 text-purple-850 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200' : 
                    'bg-slate-100 text-slate-800 dark:bg-slate-800'
      })),
      ...dayHabits.map(h => ({
        id: h.id,
        type: 'habit' as const,
        title: `${h.emoji || '✨'} ${h.habitName}`,
        startTime: h.startTime,
        endTime: h.endTime,
        category: '🟢 Habits',
        colorClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300 border-emerald-200'
      }))
    ];

    // Add assignments due on this day for visual listing
    const dayAssignments = assignments.filter(as => as.dueDate === selectedDate).map(as => ({
      id: as.id,
      type: 'assignment' as const,
      title: `📝 [Due] ${as.title} (${as.estimatedTime}m)`,
      startTime: '08:00',
      endTime: '08:30',
      category: '🔴 Assignments',
      colorClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300 border-rose-200'
    }));

    return [...blocks, ...dayAssignments].sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  // Font sizing helper classes
  const getFontSizeClass = () => {
    if (fontSize === 'small') return 'text-[11px] leading-relaxed';
    if (fontSize === 'large') return 'text-[14px] leading-relaxed';
    return 'text-xs leading-relaxed';
  };

  const getHeadingSizeClass = () => {
    if (fontSize === 'small') return 'text-xs font-bold';
    if (fontSize === 'large') return 'text-base font-black';
    return 'text-sm font-extrabold';
  };

  return (
    <div id="calendar-hub" className="space-y-6">
      
      {/* Accent/Font accessibility controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm">
        <div className="flex items-center space-x-2.5">
          <Sliders className="h-4.5 w-4.5 text-indigo-500" />
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">Accessibility & Controls</h3>
        </div>
        <div className="flex items-center space-x-3.5">
          <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-850 p-1 rounded-xl border">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase px-1.5">Text Size:</span>
            {(['small', 'medium', 'large'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => setFontSize(lvl)}
                className={`px-2.5 py-1 text-[10px] uppercase font-bold rounded-lg transition ${
                  fontSize === lvl 
                    ? 'bg-indigo-600 text-white shadow-sm font-black' 
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setShowSyncModal(true)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 text-2xs uppercase font-extrabold rounded-xl transition"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Sync accounts</span>
          </button>
        </div>
      </div>

      {/* Main Mode select header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
        <div>
          <h2 className="text-base font-black text-slate-800 dark:text-slate-150 flex items-center gap-1.5">
            <CalendarIcon className="h-5 w-5 text-indigo-500" />
            Calendar Hub
          </h2>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wide">
            Drag, complete habits, review open free segments, or let AI organize the slots.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-850 border p-1 select-none">
          {(['day', 'week', 'month'] as const).map(view => {
            const active = calendarView === view;
            return (
              <button
                key={view}
                onClick={() => setCalendarView(view)}
                className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase transition-all duration-200 ${
                  active 
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-md font-bold' 
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
                }`}
              >
                {view} View
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. DAY VIEW - GOOGLE CALENDAR STYLE TIMELINE */}
      {/* ======================================================== */}
      {calendarView === 'day' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Day timetable schedule columns */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-md">
            
            {/* Header controls select Date */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4 select-none">
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => {
                    const idx = weekDays.findIndex(wd => wd.dateStr === selectedDate);
                    if (idx > 0) setSelectedDate(weekDays[idx - 1].dateStr);
                  }}
                  className="p-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-black text-slate-700 dark:text-slate-200 px-3">
                  {selectedDate === '2026-06-02' ? 'Today (Tue, Jun 2)' : getDayNameFromDate(selectedDate) + ' (' + selectedDate + ')'}
                </span>
                <button
                  onClick={() => {
                    const idx = weekDays.findIndex(wd => wd.dateStr === selectedDate);
                    if (idx < weekDays.length - 1) setSelectedDate(weekDays[idx + 1].dateStr);
                  }}
                  className="p-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Add event button shortcut */}
              <button 
                onClick={() => setShowAddEventModal(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 text-white font-extrabold text-2xs uppercase rounded-xl hover:bg-indigo-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Slot</span>
              </button>
            </div>

            {/* Smart Workload pill */}
            <div className="mb-4 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-850/40 rounded-2xl border">
              <div className="flex items-center space-x-2">
                <span className="text-sm">🗓️</span>
                <span className="text-[11px] font-bold text-slate-400">Day Workload state:</span>
                <span className={`px-2.5 py-0.5 text-[10px] uppercase font-black rounded-lg border ${calculateWorkload(selectedDate).color}`}>
                  {calculateWorkload(selectedDate).icon} {calculateWorkload(selectedDate).status}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-semibold italic">
                {calculateWorkload(selectedDate).status === 'Heavy' ? '🔴 High pressure! Delay minor habits.' : '🟢 Roomy day. Perfect for exams study!'}
              </div>
            </div>

            {/* Hourly layout grids timeline */}
            <div className="relative border-l-2 border-slate-100 dark:border-slate-800 pl-4 space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {getActiveTimelineItems().length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-xs text-slate-400 italic font-semibold">No school, sports, or habits scheduled today.</p>
                  <p className="text-[10px] text-slate-400 mt-1">Use "Auto-Plan My Day" to automatically populate slots!</p>
                </div>
              ) : (
                getActiveTimelineItems().map((item) => (
                  <div 
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition shadow-sm ${item.colorClass} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 relative`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] uppercase font-black tracking-wider bg-white/70 dark:bg-slate-900/60 shadow-2xs px-1.5 py-0.5 rounded border">
                          {item.category}
                        </span>
                        <span className="text-[10px] font-mono font-black text-slate-500">
                          ⏰ {item.startTime} - {item.endTime}
                        </span>
                      </div>
                      <h4 className={`text-xs font-black ${getFontSizeClass()} mt-2`}>
                        {item.title}
                      </h4>
                    </div>

                    {/* Resize/Nudge & edit controls */}
                    <div className="flex items-center space-x-1 shrink-0 bg-white/80 dark:bg-slate-900/60 p-1 rounded-xl shadow-2xs border">
                      <button 
                        onClick={() => nudgeBlockTime(item.id, item.type as any, -15)}
                        title="Move 15 mins earlier"
                        className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-3xs font-black uppercase rounded-md transition"
                      >
                        ⏱️-
                      </button>
                      <button 
                        onClick={() => nudgeBlockTime(item.id, item.type as any, 15)}
                        title="Move 15 mins later"
                        className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-3xs font-black uppercase rounded-md transition"
                      >
                        ⏱️+
                      </button>
                      <span className="text-slate-300 px-0.5 text-xs">|</span>
                      <button
                        onClick={() => setSelectedEditItem({
                          id: item.id,
                          type: item.type as any,
                          title: item.title.replace(/^[^a-zA-Z0-9]+/, '').trim(), // strip emojis
                          startTime: item.startTime,
                          endTime: item.endTime
                        })}
                        className="p-1 text-indigo-500 hover:text-indigo-700 rounded transition"
                        title="Edit slot details"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (item.type === 'commitment') {
                            setCommitments(prev => prev.filter(c => c.id !== item.id));
                          } else {
                            setDailySchedules(prev => {
                              const slots = prev[selectedDate] || [];
                              return { ...prev, [selectedDate]: slots.filter(s => s.id !== item.id) };
                            });
                          }
                          rewardXpPoints(10, 'Deleted timeline slot');
                        }}
                        className="p-1 text-red-400 hover:text-red-650 rounded transition"
                        title="Delete slot"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Right sidebar panel: Gaps detection & AI suggest */}
          <div className="space-y-6">
            
            {/* Gaps / Free periods spotlight */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-md">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                🔓 Free-Time Gap Spotter
              </h4>
              
              <div className="space-y-3">
                {getFreeTimeBlocks(selectedDate).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No free blocks of 30+ minutes detected today. Super busy timeline!</p>
                ) : (
                  getFreeTimeBlocks(selectedDate).map((gap, i) => (
                    <div key={i} className="p-3 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl">
                      <div className="flex justify-between items-center text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                        <span>🔓 {gap.durationMins} minutes free duration</span>
                        <span>{gap.start} - {gap.end}</span>
                      </div>
                      
                      <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">
                        Spotted open study/rest buffer.
                      </p>

                      {/* Interactive stack suggestion */}
                      <div className="mt-2.5 pt-2.5 border-t border-emerald-100/50 flex justify-between items-center">
                        <span className="text-[9px] text-slate-400 font-bold">🤖 Recommend reading here?</span>
                        <button
                          onClick={() => {
                            // Schedule reading automatically in the free slot!
                            const newSlot: ScheduledHabit = {
                              id: 'smart_gap_' + Date.now(),
                              habitId: 'g_reading_auto',
                              habitName: 'Syllabus Book Reading',
                              category: 'Reading',
                              startTime: gap.start,
                              endTime: gap.end,
                              completed: false,
                              duration: gap.durationMins,
                              emoji: '📖',
                              color: 'indigo'
                            };

                            setDailySchedules(prev => {
                              const slots = prev[selectedDate] || [];
                              return { ...prev, [selectedDate]: [...slots, newSlot] };
                            });

                            rewardXpPoints(55, 'Scheduled habit during spotted gap');
                            alert('🎉 Scheduled "Syllabus Book Reading" habits into your spotted open gap!');
                          }}
                          className="px-2.5 py-1 bg-emerald-600 text-white font-extrabold text-[9px] rounded-lg shadow-sm hover:bg-emerald-700 transition"
                        >
                          Schedule Slot
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Micro sync instructions */}
            <div className="bg-slate-50 dark:bg-slate-850 p-5 rounded-3xl border text-center space-y-2.5 select-none text-[11px]">
              <div className="h-9 w-9 mx-auto bg-white dark:bg-slate-900 border rounded-xl flex items-center justify-center shadow-2xs">
                <CalendarDays className="h-4.5 w-4.5 text-indigo-500" />
              </div>
              <h5 className="font-extrabold text-slate-800 dark:text-slate-100">Calendar Sync</h5>
              <p className="text-slate-400 font-semibold leading-relaxed">
                Connect external classes, homework review blocks and soccer events! Supporting Google, Microsoft Outlook and Apple.
              </p>
              <button
                onClick={() => setShowSyncModal(true)}
                className="w-full mt-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition"
              >
                Sync Custom Accounts
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 2. WEEK VIEW - COMPREHENSIVE 7 DAY SUMMARY */}
      {/* ======================================================== */}
      {calendarView === 'week' && (
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-md">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500 mb-4 select-none">
              📅 Week-at-a-glance (June 1 - June 7, 2026)
            </h3>

            {/* Horizontally scrollable week list cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mb-6">
              {weekDays.map((wd) => {
                const isSelected = selectedDate === wd.dateStr;
                const workload = calculateWorkload(wd.dateStr);

                // Count items count
                const habitsCount = (dailySchedules[wd.dateStr] || []).length;
                const commitmentsList = commitments.filter(c => c.days.includes(wd.dayName));
                const asList = assignments.filter(as => as.dueDate === wd.dateStr && !as.completed);

                return (
                  <div
                    key={wd.dateStr}
                    onClick={() => {
                      setSelectedDate(wd.dateStr);
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition flex flex-col justify-between min-h-[140px] ${
                      isSelected 
                        ? 'border-indigo-600 ring-2 ring-indigo-50 dark:border-indigo-500 bg-indigo-5/10 dark:bg-indigo-950/20' 
                        : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-slate-100/40'
                    }`}
                  >
                    <div>
                      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tight">{wd.dayName.substring(0, 3)}</p>
                      <p className="text-xs font-black text-slate-700 dark:text-slate-100 mt-0.5">{wd.dateStr.split('-')[2]}</p>
                      
                      {/* Workload Indicator dot */}
                      <div className="mt-2.5 flex items-center gap-1">
                        <span className="text-[9px]">{workload.icon}</span>
                        <span className="text-[9px] font-bold text-slate-400">{workload.status}</span>
                      </div>
                    </div>

                    <div className="space-y-1 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 select-none">
                      {commitmentsList.length > 0 && (
                        <div className="text-[9px] font-extrabold text-blue-500 flex items-center space-x-1">
                          <span>🔵</span>
                          <span className="truncate max-w-full">{commitmentsList.length} classes/events</span>
                        </div>
                      )}
                      
                      {habitsCount > 0 && (
                        <div className="text-[9px] font-extrabold text-emerald-500 flex items-center space-x-1">
                          <span>🟢</span>
                          <span className="truncate max-w-full">{habitsCount} habits logged</span>
                        </div>
                      )}

                      {asList.length > 0 && (
                        <div className="text-[9px] font-extrabold text-rose-500 flex items-center space-x-1">
                          <span>🔴</span>
                          <span className="truncate max-w-full">{asList.length} due tasks</span>
                        </div>
                      )}
                      
                      {commitmentsList.length === 0 && habitsCount === 0 && asList.length === 0 && (
                        <span className="text-[8px] text-slate-400 italic block font-semibold">Empty day block</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Week Details panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800 select-none">
              
              {/* Day's checklist and timeline shortcut */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500">
                    🕒 Selected Day Detail ({getDayNameFromDate(selectedDate)} Schedule)
                  </h4>
                  <button
                    onClick={() => setCalendarView('day')}
                    className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline"
                  >
                    Go to Day Timeline
                  </button>
                </div>

                <div className="space-y-2">
                  {getActiveTimelineItems().length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4">No events or projects logged for this day slot.</p>
                  ) : (
                    getActiveTimelineItems().map((item, i) => (
                      <div key={i} className={`p-2.5 rounded-xl border flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-850/50 ${item.colorClass}`}>
                        <div>
                          <p className="font-extrabold">{item.title}</p>
                          <p className="text-[9px] mt-0.5 opacity-80 font-semibold">{item.category} • {item.startTime} - {item.endTime}</p>
                        </div>
                        <span className="text-[10px] font-bold opacity-60 tracking-tight">Active</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* High intensity homework indicator & AI stack triggers */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500">
                  ⚠️ Focus Homework Due Soon
                </h4>

                <div className="space-y-2.5">
                  {assignments.filter(as => !as.completed).slice(0, 3).map((as) => (
                    <div key={as.id} className="p-3 bg-white dark:bg-slate-900 border rounded-2xl flex justify-between items-center shadow-xs">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[8px] font-black uppercase text-rose-500">
                          <span>🚨 {as.priority} PRIORITY</span>
                          <span>•</span>
                          <span>{as.type}</span>
                        </div>
                        <p className="text-xs font-extrabold text-slate-700 dark:text-slate-100 truncate mt-1">{as.title}</p>
                        <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Due: {as.dueDate} ({as.estimatedTime}m review duration)</p>
                      </div>
                      
                      <button
                        onClick={() => {
                          setAssignments(prev => prev.map(a => a.id === as.id ? { ...a, completed: true } : a));
                          rewardXpPoints(80, 'Completed Homework task');
                        }}
                        className="p-1 text-slate-300 hover:text-emerald-500 rounded-lg transition"
                        title="Mark Completed"
                      >
                        <CheckSquare className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))}

                  {assignments.filter(as => !as.completed).length === 0 && (
                    <p className="text-xs text-slate-400 italic py-4">No remaining homework on the queue. Good job!</p>
                  )}

                  <button 
                    onClick={() => setShowAddAssignmentModal(true)}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-2xs uppercase rounded-xl transition shadow-xs"
                  >
                    + Add New Homework / Quiz
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MONTH VIEW - TRADITIONAL GRID WITH CLICK POPUP */}
      {/* ======================================================== */}
      {calendarView === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Calendar Grid card */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-md">
            
            {/* Header select */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4 select-none">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">
                🗓️ June 2026 Academic Calendar
              </h3>
              <span className="text-[10px] text-slate-400 font-bold">2026 - 2027 Academic Year</span>
            </div>

            {/* Calendar Days headings */}
            <div className="grid grid-cols-7 text-center gap-1 mb-2 select-none">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <span key={day} className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">{day}</span>
              ))}
            </div>

            {/* Grid numbers */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Padding for Monday start (June 1st, 2026 is Monday) */}
              {Array.from({ length: 30 }).map((_, idx) => {
                const dayNum = idx + 1;
                // Format YYYY-MM-DD
                const dateStr = `2026-06-${String(dayNum).padStart(2, '0')}`;

                const isSelected = selectedDate === dateStr;
                const workload = calculateWorkload(dateStr);

                // Find exams or homework due this month
                const dayHasExam = exams.some(ex => ex.date === dateStr);
                const dayHasAs = assignments.some(as => as.dueDate === dateStr && !as.completed);
                const daySlots = dailySchedules[dateStr] || [];

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedDate(dateStr);
                    }}
                    className={`p-2 rounded-2xl min-h-[72px] border cursor-pointer transition flex flex-col justify-between ${
                      isSelected 
                        ? 'border-indigo-600 bg-indigo-5/10 dark:border-indigo-500' 
                        : 'border-slate-50 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-slate-100/40'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="font-extrabold text-slate-700 dark:text-slate-100">{dayNum}</span>
                      <span className="text-[10px]" title="Workload Index">{workload.icon}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-1.5 justify-start">
                      {dayHasExam && (
                        <span className="h-1.5 w-1.5 bg-red-500 rounded-full" title="Exam/Quiz Scheduled" />
                      )}
                      {dayHasAs && (
                        <span className="h-1.5 w-1.5 bg-rose-400 rounded-full" title="Homework Task Deadline" />
                      )}
                      {daySlots.length > 0 && (
                        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" title="Routine Habits Logged" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Day selection popup overview sidebar */}
          <div className="bg-slate-50 dark:bg-slate-850 p-5 rounded-3xl border space-y-4 select-none">
            
            <div className="pb-3 border-b border-lightBorder/50">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-500">Day Details overview</span>
              <h4 className="text-xs font-black text-slate-800 dark:text-white mt-1">
                {selectedDate} ({getDayNameFromDate(selectedDate)})
              </h4>
            </div>

            <div className="space-y-2 max-h-[250px] overflow-y-auto">
              <h5 className="text-[10px] uppercase font-bold text-slate-400">Schedule list:</h5>
              {getActiveTimelineItems().length === 0 ? (
                <p className="text-[11px] text-slate-400 italic">No events or habits tracked for this June day.</p>
              ) : (
                getActiveTimelineItems().map((it, i) => (
                  <div key={i} className="p-2 border rounded-xl bg-white dark:bg-slate-900 text-[10.5px]">
                    <span className="font-bold block truncate">{it.title}</span>
                    <span className="text-[9px] text-slate-400 font-semibold">{it.startTime} - {it.endTime}</span>
                  </div>
                ))
              )}

              {/* Exams panel stack */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <h5 className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">Syllabus Exams on day:</h5>
                {exams.filter(ex => ex.date === selectedDate).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">None scheduled.</p>
                ) : (
                  exams.filter(ex => ex.date === selectedDate).map((exam) => (
                    <div key={exam.id} className="p-2 bg-red-50 text-red-800 border-red-100 rounded-xl text-[10px]">
                      <span className="font-extrabold block">🚨 {exam.subject}: {exam.title}</span>
                      <span className="font-semibold text-[9px]">Target GPA Grade: {exam.targetGrade}%</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-lightBorder/50 space-y-2">
              <button 
                onClick={() => setShowAddEventModal(true)}
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg transition text-center block uppercase"
              >
                + Add Academic Event
              </button>
              <button 
                onClick={() => setShowAddAssignmentModal(true)}
                className="w-full py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:text-slate-100 text-slate-800 font-bold text-[10px] rounded-lg transition text-center block uppercase"
              >
                + Plan Homework
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* ADD COMMITMENTS EVENT MODAL OVERLAY */}
      {/* ======================================================== */}
      {showAddEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-sm w-full shadow-2xl relative">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 mb-1.5">📅 Create Academic Event</h3>
            <p className="text-[11px] text-slate-400 font-semibold mb-4">Add core course lectures, soccer routines or student government.</p>

            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. History Prep Session"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg text-slate-700 dark:text-slate-350"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Type</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newEventType}
                    onChange={(e: any) => setNewEventType(e.target.value)}
                  >
                    <option value="school">🏫 school</option>
                    <option value="homework">📝 homework</option>
                    <option value="sports">🎾 sports</option>
                    <option value="club">👥 club</option>
                    <option value="other">✨ other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Weekly Day</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newEventDay}
                    onChange={(e) => setNewEventDay(e.target.value)}
                  >
                    {weekDays.map(wd => (
                      <option key={wd.dayName} value={wd.dayName}>{wd.dayName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Start Time</label>
                  <input
                    type="time"
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newEventStartTime}
                    onChange={(e) => setNewEventStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">End Time</label>
                  <input
                    type="time"
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newEventEndTime}
                    onChange={(e) => setNewEventEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(false)}
                  className="flex-1 py-2 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ADD ASSIGNMENT / HOMEWORK MODAL OVERLAY */}
      {/* ======================================================== */}
      {showAddAssignmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-sm w-full shadow-2xl relative">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 mb-1.5">📂 Track Academic Homework</h3>
            <p className="text-[11px] text-slate-400 font-semibold mb-4">Input homework, AP quizzes, and exams to display on calendar views.</p>

            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. stoichiometry chemistry questions"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg text-slate-700 dark:text-slate-350"
                  value={newAsTitle}
                  onChange={(e) => setNewAsTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newAsSubject}
                    onChange={(e) => setNewAsSubject(e.target.value)}
                  >
                    <option value="Math">Math</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Spanish">Spanish</option>
                    <option value="History">History</option>
                    <option value="Physics">Physics</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Task Type</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newAsType}
                    onChange={(e: any) => setNewAsType(e.target.value)}
                  >
                    <option value="Assignment">Assignment</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Test">Test</option>
                    <option value="Project">Project</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Est. Minutes</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newAsTime}
                    onChange={(e) => setNewAsTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Due Date</label>
                  <select
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={newAsDate}
                    onChange={(e) => setNewAsDate(e.target.value)}
                  >
                    {weekDays.map(wd => (
                      <option key={wd.dateStr} value={wd.dateStr}>{wd.dayName} ({wd.dateStr})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Priority Weights</label>
                <div className="flex gap-2">
                  {(['High', 'Medium', 'Low'] as const).map(prio => (
                    <button
                      key={prio}
                      type="button"
                      onClick={() => setNewAsPriority(prio)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                        newAsPriority === prio 
                          ? 'bg-rose-600 text-white shadow-xs font-black' 
                          : 'bg-slate-50 dark:bg-slate-850 text-slate-400 border'
                      }`}
                    >
                      {prio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAssignmentModal(false)}
                  className="flex-1 py-2 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* EDIT MODAL FOR A SINGLE SCHEDULE TIMELINE BLOCK */}
      {/* ======================================================== */}
      {selectedEditItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-sm w-full shadow-2xl relative">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 mb-1.5">⚙️ Adjust Active Slot</h3>
            <p className="text-[11px] text-slate-400 font-semibold mb-4">Resize or edit scheduled blocks directly.</p>

            <form onSubmit={handleSaveBlockEdit} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Slot Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg text-slate-700 dark:text-slate-350"
                  value={selectedEditItem.title}
                  onChange={(e) => setSelectedEditItem(prev => prev ? { ...prev, title: e.target.value } : null)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Start Time</label>
                  <input
                    type="time"
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={selectedEditItem.startTime}
                    onChange={(e) => setSelectedEditItem(prev => prev ? { ...prev, startTime: e.target.value } : null)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">End Time</label>
                  <input
                    type="time"
                    className="w-full px-2 py-2 text-xs bg-slate-50 dark:bg-slate-850 border rounded-lg"
                    value={selectedEditItem.endTime}
                    onChange={(e) => setSelectedEditItem(prev => prev ? { ...prev, endTime: e.target.value } : null)}
                  />
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEditItem(null)}
                  className="flex-1 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl"
                >
                  Save Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MOCK SYNC OUTLOOK / GOOGLE CALENDAR ACCOUNTS */}
      {/* ======================================================== */}
      {showSyncModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in font-sans">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl max-w-sm w-full shadow-2xl relative text-center">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 mb-1">🔄 Connect Student Accounts</h4>
            <p className="text-[11px] text-slate-400 font-semibold mb-4 leading-normal">
              Import course syllabi, quizzes schedules and track core milestones instantly.
            </p>

            {syncStatus === 'idle' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSyncProvider('google')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition ${
                      syncProvider === 'google' ? 'bg-indigo-50 border-indigo-500' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xl">🔵</span>
                    <span className="text-[9px] font-bold">Google Calc</span>
                  </button>
                  <button
                    onClick={() => setSyncProvider('outlook')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition ${
                      syncProvider === 'outlook' ? 'bg-indigo-50 border-indigo-500' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xl">🟣</span>
                    <span className="text-[9px] font-bold">Outlook</span>
                  </button>
                  <button
                    onClick={() => setSyncProvider('apple')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition ${
                      syncProvider === 'apple' ? 'bg-indigo-50 border-indigo-500' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xl">🟢</span>
                    <span className="text-[9px] font-bold">Apple iCloud</span>
                  </button>
                </div>

                <button
                  onClick={triggerMockCalendarSync}
                  className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase rounded-xl transition shadow-xs"
                >
                  Confirm Sync Accounts
                </button>
              </div>
            ) : syncStatus === 'linking' ? (
              <div className="py-6 space-y-4">
                <div className="h-8 w-8 mx-auto border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-350">Linking with secure {syncProvider} API endpoints...</p>
              </div>
            ) : (
              <div className="py-4 space-y-4">
                <div className="h-10 w-10 mx-auto bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-200">
                  <Check className="h-5 w-5 stroke-[3]" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-100">Synched Completed!</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed font-semibold">
                    Successfully loaded 3 recurring student lectures into your calendar slots! Earned +150 XP.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowSyncModal(false);
                    setSyncStatus('idle');
                  }}
                  className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-600"
                >
                  Awesome
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
