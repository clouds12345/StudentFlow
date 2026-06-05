import React from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';

interface CalendarPreviewStripProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  weekStartDay: 'Sunday' | 'Monday' | 'Saturday';
  dailySchedules: Record<string, any[]>;
  commitments: any[];
}

export default function CalendarPreviewStrip({
  selectedDate,
  setSelectedDate,
  weekStartDay,
  dailySchedules,
  commitments
}: CalendarPreviewStripProps) {
  
  // Helper to generate a 7-day array starting from the correct day in the week of selectedDate
  const getWeekDates = (anchorDateStr: string) => {
    const anchor = new Date(anchorDateStr + 'T00:00:00');
    const day = anchor.getDay(); // 0: Sun, 1: Mon, ..., 6: Sat
    
    let offset = 0;
    if (weekStartDay === 'Monday') {
      offset = day === 0 ? -6 : 1 - day;
    } else if (weekStartDay === 'Saturday') {
      offset = day === 6 ? 0 : -(day + 1);
    } else {
      // Sunday
      offset = -day;
    }
    
    const startOfWeek = new Date(anchor);
    startOfWeek.setDate(anchor.getDate() + offset);
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const current = new Date(startOfWeek);
      current.setDate(startOfWeek.getDate() + i);
      
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const dayName = current.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = current.getDate();
      
      dates.push({ dateStr, dayName, dayNum });
    }
    return dates;
  };

  const weekDays = getWeekDates(selectedDate);

  // Shifts the week by 7 days forward or backward
  const shiftWeek = (days: number) => {
    const currentAnchor = new Date(selectedDate + 'T00:00:00');
    currentAnchor.setDate(currentAnchor.getDate() + days);
    
    const yyyy = currentAnchor.getFullYear();
    const mm = String(currentAnchor.getMonth() + 1).padStart(2, '0');
    const dd = String(currentAnchor.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  // Helper to see if a date has any activities
  const hasActivities = (dateStr: string) => {
    const scheduledHabitsCount = (dailySchedules[dateStr] || []).length;
    // Map week day name to commitments
    const current = new Date(dateStr + 'T00:00:00');
    const weekName = current.toLocaleDateString('en-US', { weekday: 'long' });
    const commitmentCount = commitments.filter(c => c.days.includes(weekName)).length;
    
    return scheduledHabitsCount > 0 || commitmentCount > 0;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-4 shadow-xs select-none animate-fade-in">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
          <CalendarDays className="h-4.5 w-4.5" />
          <h4 id="calendar-preview-title" className="text-xs font-black uppercase tracking-wider">
            Calendar Quick Preview
          </h4>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => shiftWeek(-7)}
            type="button"
            className="p-1 rounded-lg border border-slate-150 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 transition"
            title="Previous Week"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-[10px] font-black uppercase font-mono text-slate-400 bg-slate-50 dark:bg-slate-850 px-2 py-1 rounded">
            Week view
          </span>
          <button
            onClick={() => shiftWeek(7)}
            type="button"
            className="p-1 rounded-lg border border-slate-150 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 transition"
            title="Next Week"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {weekDays.map((day) => {
          const isActive = day.dateStr === selectedDate;
          const activityDot = hasActivities(day.dateStr);
          
          return (
            <button
              key={day.dateStr}
              type="button"
              onClick={() => setSelectedDate(day.dateStr)}
              className={`flex flex-col items-center justify-between py-2 rounded-2xl border transition outline-none cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500 text-white shadow-md transform scale-102 font-black'
                  : 'bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-850/60 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span className={`text-[9px] uppercase tracking-wider ${isActive ? 'text-indigo-100' : 'text-slate-400 font-bold'}`}>
                {day.dayName.substring(0, 3)}
              </span>
              <span className="text-sm font-black mt-1">
                {day.dayNum}
              </span>
              {activityDot ? (
                <div className={`h-1.5 w-1.5 rounded-full mt-1.5 ${isActive ? 'bg-emerald-300' : 'bg-indigo-500'}`} />
              ) : (
                <div className="h-1.5 w-1.5 mt-1.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
