import React, { useState } from 'react';
import { Bot, Sparkles, MessageSquare, Send, Sun, CloudRain, Thermometer, Calendar } from 'lucide-react';

interface SmartCoachProps {
  onSuggestAction: (actionType: 'move_reading' | 'add_workout') => void;
  streakDays: number;
}

export default function SmartCoach({ onSuggestAction, streakDays }: SmartCoachProps) {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'coach', text: 'Hey there! I am your StudentFlow Advisory Bot 🤖. I optimized your sports, classes and habits. Type a class subject or ask for study tips!' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Rotating student inspirational quote
  const quotes = [
    "“The secret of getting ahead is getting started.” — Mark Twain",
    "“Your consistency is your superpower—1% better every single day!”",
    "“Focus on the process, not the outcome. Success follows routine.”",
    "“AP tests are marathons, not sprints. Protect your study buffer zones!”"
  ];
  const [activeQuoteIndex] = useState(() => Math.floor(Math.random() * quotes.length));

  // Dynamic Weather
  const weatherDescriptions = [
    { text: "Sunny, 22°C — Fantastic afternoon for a focused outdoor walk!", icon: "☀️" },
    { text: "Clear Skies, 19°C — Perfect lighting conditions. Lock in focus windows early!", icon: "✨" },
    { text: "Mild breeze, 20°C — Great oxygen flow. Great time to reset buffers.", icon: "🍃" }
  ];
  const [activeWeatherIndex] = useState(() => Math.floor(Math.random() * weatherDescriptions.length));

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    // Simulate AI thinking and outputting customized student recommendations
    setTimeout(() => {
      let coachReply = '';
      const promptLower = userMsg.toLowerCase();

      if (promptLower.includes('exam') || promptLower.includes('test') || promptLower.includes('gpa')) {
        coachReply = "To maximize success on syllabus tests, chunk preparation into 25-minute Pomodoro sprints. We highly suggest scheduling reviews immediately after your club or sports commitments!";
      } else if (promptLower.includes('stressed') || promptLower.includes('tired') || promptLower.includes('burnout')) {
        coachReply = "I hear you! Stress is highly normal. Try reducing low-priority habits today and make sure you leaves at least a 15-minute screenless breathing spacing after school.";
      } else if (promptLower.includes('study') || promptLower.includes('habit')) {
        coachReply = "Habit stacking is key! For example: do vocabulary flashcards right after hydration stretch, or read book immediately before brushing teeth.";
      } else {
        coachReply = "Superb question. To build consistency, keep daily streaks active. Let me know if you want me to auto-schedule workouts or re-buffer tomorrow's afternoon tasks!";
      }

      setChatHistory(prev => [...prev, { sender: 'coach', text: coachReply }]);
      setIsTyping(false);
    }, 1000);
  };

  const [hasMovedReading, setHasMovedReading] = useState(false);
  const [hasAddedWorkout, setHasAddedWorkout] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-lg space-y-5 transition-all duration-300">
      
      {/* Weather and Motivational banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl border border-indigo-100/50 dark:border-slate-750">
        <div className="flex items-center space-x-3">
          <span className="text-2xl bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm">
            {weatherDescriptions[activeWeatherIndex].icon}
          </span>
          <div>
            <p className="text-[10px] uppercase font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400">Silicon Valley Weather</p>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-0.5">
              {weatherDescriptions[activeWeatherIndex].text}
            </p>
          </div>
        </div>
        <div className="text-right border-t sm:border-t-0 pt-2 sm:pt-0">
          <p className="text-[9px] italic text-slate-400 dark:text-slate-400 leading-snug">
            {quotes[activeQuoteIndex]}
          </p>
        </div>
      </div>

      {/* Reactive Smart Prompts Panel */}
      <div className="space-y-2.5">
        <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500">
          🤖 Smart Coach Recommendations
        </h4>

        {/* Dynamic Coach Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          {/* Card 1: Reschedule reading */}
          <div className="bg-slate-50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 mb-1">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Schedule Adjuster</span>
              </div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-normal">
                "Looks like you have tennis at 4 PM. Want me to shift your Reading habit to tonight at 8 PM?"
              </p>
            </div>
            <button 
              onClick={() => {
                onSuggestAction('move_reading');
                setHasMovedReading(true);
              }}
              disabled={hasMovedReading}
              className={`w-full mt-3 text-2xs font-extrabold py-2 px-3 rounded-xl transition-all ${
                hasMovedReading 
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 cursor-default'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md active:scale-95'
              }`}
            >
              {hasMovedReading ? '✓ Shifted to 8:00 PM' : 'Move Reading to Night'}
            </button>
          </div>

          {/* Card 2: Workout or Streaks */}
          <div className="bg-slate-50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 mb-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Streak & Density</span>
              </div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-normal">
                "Tomorrow's secondary load is 40% lighter than usual. Would you like to stack a workout session?"
              </p>
            </div>
            <button
              onClick={() => {
                onSuggestAction('add_workout');
                setHasAddedWorkout(true);
              }}
              disabled={hasAddedWorkout}
              className={`w-full mt-3 text-2xs font-extrabold py-2 px-3 rounded-xl transition-all ${
                hasAddedWorkout 
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 cursor-default'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md active:scale-95'
              }`}
            >
              {hasAddedWorkout ? '✓ Added workout' : 'Schedule Workout Prep'}
            </button>
          </div>

        </div>
      </div>

      {/* Embedded Permanent Coach Chat sidebar */}
      <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-indigo-500" />
            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">Chat with StudentFlow Coach</h4>
          </div>
          <span className="text-[8px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 uppercase font-extrabold tracking-wider px-2 py-0.5 rounded">
            Live AI
          </span>
        </div>

        {/* Chat History Container */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950/35 border dark:border-slate-800/80 rounded-2xl h-44 overflow-y-auto space-y-2">
          {chatHistory.map((item, idx) => (
            <div key={idx} className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[85%] p-2.5 rounded-xl text-xs leading-normal ${
                  item.sender === 'user'
                    ? 'bg-indigo-600 text-white font-semibold rounded-br-2xs'
                    : 'bg-white dark:bg-slate-900 border text-slate-800 dark:text-slate-200 rounded-bl-2xs'
                }`}
              >
                {item.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex items-center space-x-1 p-2 bg-white rounded-lg border w-12 justify-center">
              <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full animate-bounce" />
              <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full animate-bounce delay-100" />
              <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full animate-bounce delay-200" />
            </div>
          )}
        </div>

        {/* Chat Input form */}
        <form onSubmit={handleSendMessage} className="flex space-x-1.5">
          <input
            type="text"
            placeholder="Ask about Chemistry exam prep, soccer buffers..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-850 border dark:border-slate-805 rounded-xl text-xs text-slate-755 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="p-2 border bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
