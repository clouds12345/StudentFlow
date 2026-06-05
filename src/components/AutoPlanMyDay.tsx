import React, { useState } from 'react';
import { CalendarDays, Sparkles, Check, RefreshCw, Edit2, Play, AlertCircle, Plus, Trash2 } from 'lucide-react';

interface AutoPlanBlock {
  title: string;
  startTime: string; // 'HH:MM'
  endTime: string; // 'HH:MM'
  type: 'school' | 'sports' | 'club' | 'homework' | 'habit' | 'other';
  emoji: string;
  duration?: number;
}

interface AutoPlanProps {
  initialHabits: Array<{ name: string; emoji: string; duration: number }>;
  onAcceptPlan: (blocks: AutoPlanBlock[]) => void;
}

export default function AutoPlanMyDay({ initialHabits, onAcceptPlan }: AutoPlanProps) {
  const [schoolStart, setSchoolStart] = useState('08:00');
  const [schoolEnd, setSchoolEnd] = useState('15:00');
  const [homeworkMins, setHomeworkMins] = useState('60');
  const [sportsDetail, setSportsDetail] = useState('Tennis Practice (AP Varsity)');
  const [clubsDetail, setClubsDetail] = useState('Spanish Conversation Club');

  const [isLoading, setIsLoading] = useState(false);
  const [plannedBlocks, setPlannedBlocks] = useState<AutoPlanBlock[]>([]);
  const [aiReasoning, setAiReasoning] = useState('');

  // Manual Adjust active states
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editStartStr, setEditStartStr] = useState('');
  const [editEndStr, setEditEndStr] = useState('');

  const triggerAutoPlan = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auto-plan-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolStart,
          schoolEnd,
          homeworkMins,
          sportsDetail,
          clubsDetail,
          habits: initialHabits
        })
      });

      const data = await response.json();
      if (data && data.plannedBlocks) {
        setPlannedBlocks(data.plannedBlocks);
        setAiReasoning(data.reasoning || 'Schedule completed cleanly!');
      }
    } catch (err) {
      console.error('Failed to trigger AutoPlan:', err);
      // Fallback locally
      const mockResult: AutoPlanBlock[] = [
        { title: 'School Morning Block', startTime: schoolStart, endTime: schoolEnd, type: 'school', emoji: '🏫' },
        { title: sportsDetail, startTime: '15:30', endTime: '16:30', type: 'sports', emoji: '🎾' },
        { title: clubsDetail, startTime: '16:45', endTime: '17:30', type: 'club', emoji: '👥' },
        { title: 'Focus Homework review', startTime: '18:30', endTime: '19:30', type: 'homework', emoji: '📝' },
        { title: 'Workout Session', startTime: '20:00', endTime: '20:30', type: 'habit', emoji: '🏃' },
        { title: 'Night Book Reading', startTime: '21:00', endTime: '21:30', type: 'habit', emoji: '📚' }
      ];
      setPlannedBlocks(mockResult);
      setAiReasoning('Local sandbox fallback planner triggered: Optimized around high school slots and study buffers.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveManualAdjustment = (index: number) => {
    setPlannedBlocks(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        startTime: editStartStr,
        endTime: editEndStr
      };
      return updated;
    });
    setEditIndex(null);
  };

  const dragNudgeUp = (index: number) => {
    if (index === 0) return;
    setPlannedBlocks(prev => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      return copy;
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xl p-6 relative overflow-hidden transition-all duration-300">
      
      {/* Decorative Badge */}
      <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-500 to-violet-500 text-white text-[10px] font-extrabold uppercase px-4 py-1.5 rounded-bl-xl select-none flex items-center space-x-1.5 shadow-md">
        <Sparkles className="h-3 w-3 animate-spin" />
        <span>Flagship Planner</span>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <CalendarDays className="text-indigo-600 h-6 w-6" />
          Auto-Plan My Day (AI Scheduler)
        </h3>
        <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
          Enter your current academic and sports details, and StudentFlow AI will generate a seamless, custom hour-by-hour itinerary!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Input Parameters column */}
        <div className="space-y-4">
          <div className="bg-slate-50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
            <div>
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                🏫 School Hours
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={schoolStart}
                  onChange={(e) => setSchoolStart(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg"
                />
                <input
                  type="time"
                  value={schoolEnd}
                  onChange={(e) => setSchoolEnd(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                📝 Estimated Homework/Study duration
              </label>
              <select
                value={homeworkMins}
                onChange={(e) => setHomeworkMins(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg font-medium"
              >
                <option value="30">30 Minutes</option>
                <option value="60">1 Hour (Suggested AP average)</option>
                <option value="120">2 Hours (Deep Focus session)</option>
                <option value="180">3 Hours (Intense Exam cram)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                🏃 Sports Commitments & Athletics
              </label>
              <input
                type="text"
                value={sportsDetail}
                onChange={(e) => setSportsDetail(e.target.value)}
                placeholder="e.g. Soccer @ 3:30 PM (or write 'None')"
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                👥 Clubs & Extracurriculars
              </label>
              <input
                type="text"
                value={clubsDetail}
                onChange={(e) => setClubsDetail(e.target.value)}
                placeholder="e.g. Debate Club @ 5:00 PM (or write 'None')"
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          <button
            onClick={triggerAutoPlan}
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm py-3 rounded-xl transition shadow-lg active:scale-95 flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="h-4 w-4 stroke-[2]" />
            <span>{isLoading ? 'Crafting AI Schedule...' : 'Auto-Plan My Day'}</span>
          </button>
        </div>

        {/* AI Output / Sequence Summary column */}
        <div className="bg-slate-50 dark:bg-slate-950/30 p-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="space-y-3">
            {plannedBlocks.length === 0 ? (
              <div className="text-center py-10">
                <AlertCircle className="h-8 w-8 text-indigo-400 mx-auto mb-2 animate-bounce" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">No Auto-Planned Sequence Loaded Yet</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] mx-auto">
                  Click 'Auto-Plan My Day' and AI will sequence your daily commitments and habits beautifully.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-slate-700 dark:text-slate-300">Generated Itinerary</span>
                  <button 
                    onClick={() => setIsAdjusting(!isAdjusting)}
                    className="text-[10px] bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded font-bold"
                  >
                    {isAdjusting ? 'Done Adjusting' : '🔧 Adjust Times'}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {plannedBlocks.map((block, i) => {
                    const typeColors: Record<string, string> = {
                      school: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                      sports: 'bg-orange-100 text-orange-800 border-orange-200',
                      club: 'bg-purple-100 text-purple-800 border-purple-200',
                      homework: 'bg-pink-100 text-pink-800 border-pink-200',
                      habit: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                    };
                    const isEditing = editIndex === i;

                    return (
                      <div key={i} className="flex items-center space-x-2 bg-white dark:bg-slate-900 border p-2 rounded-xl border-slate-100 shadow-sm transition">
                        <span className="text-lg">{block.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">{block.title}</p>
                          
                          {isEditing ? (
                            <div className="flex items-center space-x-1 mt-1">
                              <input
                                type="text"
                                value={editStartStr}
                                onChange={(e) => setEditStartStr(e.target.value)}
                                className="w-12 text-[10px] p-0.5 border rounded"
                              />
                              <span className="text-[8px] text-slate-400">to</span>
                              <input
                                type="text"
                                value={editEndStr}
                                onChange={(e) => setEditEndStr(e.target.value)}
                                className="w-12 text-[10px] p-0.5 border rounded"
                              />
                              <button 
                                onClick={() => saveManualAdjustment(i)} 
                                className="bg-emerald-500 text-white p-0.5 rounded text-[8px]"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <p className="text-[9px] text-slate-400 font-semibold">
                              ⏰ {block.startTime} — {block.endTime} •{' '}
                              <span className="capitalize text-indigo-500 font-bold">{block.type}</span>
                            </p>
                          )}
                        </div>

                        {/* Order helper arrows */}
                        {isAdjusting && !isEditing && (
                          <div className="flex space-x-1">
                            <button 
                              onClick={() => {
                                setEditIndex(i);
                                setEditStartStr(block.startTime);
                                setEditEndStr(block.endTime);
                              }} 
                              className="p-1 hover:bg-slate-100 border rounded text-slate-500"
                            >
                              <Edit2 className="h-2.5 w-2.5" />
                            </button>
                            <button 
                              onClick={() => dragNudgeUp(i)}
                              disabled={i === 0}
                              className="p-0.5 px-1 hover:bg-indigo-50 hover:text-indigo-600 text-[8px] font-extrabold bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-800 text-slate-400"
                            >
                              ▲
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* AI Reasoning notes */}
                {aiReasoning && (
                  <div className="bg-indigo-50/50 dark:bg-indigo-950/20 text-[10px] p-2.5 rounded-xl border border-indigo-100/50 text-indigo-700 leading-relaxed font-semibold dark:text-indigo-300">
                    💡 <strong>AI Smart Insight:</strong> {aiReasoning}
                  </div>
                )}
              </div>
            )}
          </div>

          {plannedBlocks.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mt-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={triggerAutoPlan}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs py-2 rounded-xl transition flex items-center justify-center space-x-1"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Regenerate</span>
              </button>
              <button
                onClick={() => onAcceptPlan(plannedBlocks)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 rounded-xl transition flex items-center justify-center space-x-1"
              >
                <Check className="h-3 w-3" />
                <span>Accept Auto-Plan</span>
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
