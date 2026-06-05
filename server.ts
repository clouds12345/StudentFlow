/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Suggested Scheduling API
app.post('/api/suggest-schedule', async (req, res) => {
  const { habits, commitments, dateString } = req.body;

  if (!habits || !commitments) {
    return res.status(400).json({ error: 'Missing habits or commitments data.' });
  }

  const prompt = `
    You are an expert student productivity scheduler. Your job is to distribute habits into a student's daily schedule for the date ${dateString}.
    
    Here is the student's profile of commitments (e.g. school start/end, sports, homework, work shifts) for today:
    ${JSON.stringify(commitments, null, 2)}
    
    Here are the habits that the student needs or wants to complete today:
    ${JSON.stringify(habits, null, 2)}

    Schedule rules:
    1. AVOID scheduling comments during the student's commitments. Commitments are absolute blocks (e.g. if school is 08:30 to 15:00, nothing else goes there).
    2. Respect the habit's preferredTimeOfDay ('morning' is roughly 06:00-11:30, 'afternoon' is 12:00-17:00, 'evening' is 17:30-22:00, 'any' is flexible).
    3. Respect priority levels: High priority habits should be scheduled in the optimal times.
    4. Leave at least 15-30 mins buffer between tasks if possible, and ensure the student isn't overloaded.
    5. Spread habits throughout the day so they have breathing space for relaxation.
    6. Return a list of scheduled habits with their start time and end time (format 'HH:MM' in 24hr format) and a brief coach explanation of why this schedule rules.

    Please provide the final list of scheduled habits.
  `;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scheduledHabits: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    habitId: { type: Type.STRING },
                    habitName: { type: Type.STRING },
                    startTime: { type: Type.STRING, description: "Start time in 'HH:MM' format" },
                    endTime: { type: Type.STRING, description: "End time in 'HH:MM' format" }
                  },
                  required: ['habitId', 'habitName', 'startTime', 'endTime']
                },
                description: 'List of optimized scheduled habits'
              },
              message: { type: Type.STRING, description: 'Explanation of how the schedule was carefully set up' }
            },
            required: ['scheduledHabits', 'message']
          }
        }
      });

      if (response && response.text) {
        return res.json(JSON.parse(response.text.trim()));
      }
    } catch (e: any) {
      console.error('Gemini Scheduling Error:', e);
      // Fallback to local scheduler on API failure
    }
  }

  // --- LOCAL DETERMINISTIC SCHEDULING FALLBACK ---
  // If the user has not configured Gemini, or the call fails, we execute a premium slot-allocation algorithm.
  console.log('Using local scheduler fallback...');
  const parsedSchedule = scheduleLocally(habits, commitments);
  return res.json(parsedSchedule);
});

// 2. AI Coach Analysis API
app.post('/api/ai-coach', async (req, res) => {
  const { habits, commitments, journals, studySessions, exams } = req.body;

  const prompt = `
    You are FlowState's elite AI Academic & Wellness Coach. Your mission is to help students excel academically while maintaining stellar mental hygiene and building strong habits.
    
    Examine the student's status metrics:
    - Habits definitions: ${JSON.stringify(habits || [])}
    - Weekly commitments: ${JSON.stringify(commitments || [])}
    - Recent mood and reflection journal entries: ${JSON.stringify(journals || [])}
    - Focus study sessions tracked: ${JSON.stringify(studySessions || [])}
    - Upcoming exams & targets: ${JSON.stringify(exams || [])}

    Write a brief, punchy, high-impact coach evaluation (markdown formatted). It must:
    1. Specifically evaluate their current wellness status (e.g., if stressed in journal, highlight physical health patterns or sleep).
    2. Call out any overloaded calendars or potential scheduling conflicts (e.g. study burnout).
    3. Highlight their accomplishments or streak milestones.
    4. Provide 3 actionable and hyper-specific habit-stacking tips (e.g., "Right after ending school at 3:00 PM, do your 15-minute Spanish session before sitting down for homework").
    5. Determine if any schedule alert matches.

    Return the diagnosis in structured JSON.
  `;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              content: { type: Type.STRING, description: "Main feedback review in Markdown format" },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 actionable bulleted tips"
              },
              scheduleAlert: {
                type: Type.STRING,
                description: "Overload alert, time clash notification, or empty if schedule is well-spaced."
              }
            },
            required: ['content', 'tips']
          }
        }
      });

      if (response && response.text) {
        return res.json(JSON.parse(response.text.trim()));
      }
    } catch (e: any) {
      console.error('Gemini AI Coach Error:', e);
      // Fallback to local rule-based diagnostics
    }
  }

  // --- LOCAL RULE-BASED DIAGNOSTICS FALLBACK ---
  console.log('Using local AI Coach fallback...');
  const formattedAdvice = getLocalCoachAdvice(habits, commitments, journals, studySessions, exams);
  return res.json(formattedAdvice);
});

// Helper: Deterministic Schedule generator for offline/fallback utilization
function scheduleLocally(habits: any[], commitments: any[]) {
  const scheduledHabits: any[] = [];
  
  // Hours representation (00:00 to 24:00 is represented as 1440 minutes)
  const isBusy = new Array(1440).fill(false);

  // Mark commitment slots as busy
  commitments.forEach((cmt) => {
    const [sH, sM] = cmt.startTime.split(':').map(Number);
    const [eH, eM] = cmt.endTime.split(':').map(Number);
    const startMin = sH * 60 + sM;
    const endMin = eH * 60 + eM;
    for (let i = startMin; i < endMin; i++) {
      if (i < 1440) isBusy[i] = true;
    }
  });

  // Sort habits by priority (High -> Medium -> Low)
  const priorityMap = { High: 3, Medium: 2, Low: 1 };
  const sortedHabits = [...habits].sort((a, b) => (priorityMap[b.priority] || 1) - (priorityMap[a.priority] || 1));

  sortedHabits.forEach((habit) => {
    const duration = habit.duration || 20;
    
    // Find preferred window starting points
    let startMin = 360; // default 6:00 AM
    let endMin = 1320;  // default 10:00 PM

    if (habit.preferredTimeOfDay === 'morning') {
      startMin = 360;  // 6:00 AM
      endMin = 690;   // 11:30 AM
    } else if (habit.preferredTimeOfDay === 'afternoon') {
      startMin = 720;  // 12:00 PM
      endMin = 1020;  // 5:00 PM
    } else if (habit.preferredTimeOfDay === 'evening') {
      startMin = 1050; // 5:30 PM
      endMin = 1350;  // 10:30 PM
    }

    // Look for a continuous block inside the window
    let foundStart = -1;
    for (let s = startMin; s <= endMin - duration; s += 15) {
      let isWindowFree = true;
      for (let i = s; i < s + duration; i++) {
        if (isBusy[i]) {
          isWindowFree = false;
          break;
        }
      }
      if (isWindowFree) {
        foundStart = s;
        break;
      }
    }

    // Default to any time if preferred window is blocked
    if (foundStart === -1) {
      for (let s = 360; s <= 1380 - duration; s += 15) {
        let isWindowFree = true;
        for (let i = s; i < s + duration; i++) {
          if (isBusy[i]) {
            isWindowFree = false;
            break;
          }
        }
        if (isWindowFree) {
          foundStart = s;
          break;
        }
      }
    }

    // If still blocked, place it by pushing through constraints (e.g. late night)
    if (foundStart === -1) {
      foundStart = 1320; // 10 PM fallback
    }

    // Lock the chosen slots to avoid scheduling clashes
    for (let i = foundStart; i < foundStart + duration; i++) {
      if (i < 1440) isBusy[i] = true;
    }

    // Map minute back to HH:MM format
    const startHourStr = String(Math.floor(foundStart / 60)).padStart(2, '0');
    const startMinStr = String(foundStart % 60).padStart(2, '0');
    
    const endTotal = foundStart + duration;
    const endHourStr = String(Math.floor(endTotal / 60)).padStart(2, '0');
    const endMinStr = String(endTotal % 60).padStart(2, '0');

    scheduledHabits.push({
      habitId: habit.id,
      habitName: habit.name,
      startTime: `${startHourStr}:${startMinStr}`,
      endTime: `${endHourStr}:${endMinStr}`,
    });
  });

  return {
    scheduledHabits,
    message: 'We analyzed your commitments and set up these habits nicely in your open schedule gaps to give you plenty of breathing room. High priority habits are slotted first!',
  };
}
// 3. Flagship Auto-Plan My Day API
app.post('/api/auto-plan-day', async (req, res) => {
  const { schoolStart, schoolEnd, homeworkMins, sportsDetail, clubsDetail, habits } = req.body;

  const defaultHabits = habits && habits.length > 0 ? habits : [
    { name: 'Workout', duration: 30, emoji: '🏃' },
    { name: 'Reading', duration: 20, emoji: '📚' },
    { name: 'Spanish Practice', duration: 15, emoji: '🇪🇸' }
  ];

  const prompt = `
    You are StudentFlow's absolute flagship AI Scheduler. Create a complete, logical hour-by-hour planner for a study day.
    
    Inputs supplied by student:
    - School Hours: ${schoolStart || '08:00'} to ${schoolEnd || '15:00'}
    - Homework Duration: ${homeworkMins || '60'} minutes
    - Sports Commitments: ${sportsDetail || 'Tennis Practice at 3:30 PM for 1 hour'}
    - Clubs Commitments: ${clubsDetail || 'No active details supplied'}
    - Habits desired to stack today: ${JSON.stringify(defaultHabits)}

    Rules:
    1. Organize everything into sorted timing blocks starting from school morning through sleep preparation.
    2. Ensure no blocks overlap. Each block must have discrete 'startTime' and 'endTime' (format 'HH:MM').
    3. Homework should be slotted when high cognitive energy remains (often before or after dinner or around late afternoon).
    4. Fit the habits (e.g., Reading, Spanish, Workout) intelligently into open timezone slots. For example, a workout can sit before sports or of an afternoon, and reading is perfect for late night relaxation!
    5. Return a highly professional response JSON containing:
       - 'plannedBlocks': Array of items with 'title', 'startTime', 'endTime', 'type' ('school' | 'sports' | 'club' | 'homework' | 'habit' | 'other'), 'emoji', 'duration' (mins)
       - 'reasoning': concise punchy bulleted AI commentary of why this daily flow boosts productivity and avoids burnout.
  `;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              plannedBlocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    startTime: { type: Type.STRING, description: "format 'HH:MM'" },
                    endTime: { type: Type.STRING, description: "format 'HH:MM'" },
                    type: { type: Type.STRING, description: "'school', 'sports', 'club', 'homework', 'habit', 'other'" },
                    emoji: { type: Type.STRING },
                    duration: { type: Type.INTEGER }
                  },
                  required: ['title', 'startTime', 'endTime', 'type', 'emoji']
                }
              },
              reasoning: { type: Type.STRING }
            },
            required: ['plannedBlocks', 'reasoning']
          }
        }
      });

      if (response && response.text) {
        return res.json(JSON.parse(response.text.trim()));
      }
    } catch (e: any) {
      console.error('Gemini Flagship AutoPlan Error:', e);
    }
  }

  // --- LOCAL HIGH-FIDELITY SCHEDULER FALLBACK FOR AUTOPLAN ---
  console.log('Using local sandbox auto-planner...');
  const plannedBlocks: any[] = [];

  // Add School
  plannedBlocks.push({
    title: 'School Block',
    startTime: schoolStart || '08:00',
    endTime: schoolEnd || '15:00',
    type: 'school',
    emoji: '🏫',
    duration: 420
  });

  // Sports slot
  let sportsEnd = '16:30';
  if (sportsDetail && sportsDetail.toLowerCase().includes('none') === false) {
    plannedBlocks.push({
      title: sportsDetail,
      startTime: '15:30',
      endTime: sportsEnd,
      type: 'sports',
      emoji: '🎾',
      duration: 60
    });
  } else {
    sportsEnd = schoolEnd || '15:00';
  }

  // Club slot
  let clubEnd = '17:30';
  if (clubsDetail && clubsDetail.toLowerCase().includes('none') === false) {
    plannedBlocks.push({
      title: clubsDetail,
      startTime: '16:45',
      endTime: clubEnd,
      type: 'club',
      emoji: '👥',
      duration: 45
    });
  } else {
    clubEnd = sportsEnd;
  }

  // Now we calculate evening times for habits and homework
  let currentHour = 18;
  let currentMin = 0;

  // Add Habits or Homework
  plannedBlocks.push({
    title: 'Focus Homework Block',
    startTime: `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`,
    endTime: `${String(currentHour + 1).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`,
    type: 'homework',
    emoji: '📝',
    duration: Number(homeworkMins) || 60
  });
  currentHour += 1; // 19:00

  // Interleave habit blocks
  defaultHabits.forEach((habit: any) => {
    const dur = Number(habit.duration) || 20;
    const startStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
    
    currentMin += dur;
    if (currentMin >= 60) {
      currentHour += 1;
      currentMin = currentMin % 60;
    }
    const endStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
    
    plannedBlocks.push({
      title: habit.name || habit.habitName || 'Student Habit',
      startTime: startStr,
      endTime: endStr,
      type: 'habit',
      emoji: habit.emoji || '✨',
      duration: dur
    });
  });

  return res.json({
    plannedBlocks,
    reasoning: `Highly optimized study flow crafted carefully! We prioritized your principal ${schoolStart || '08:00'}-${schoolEnd || '15:00'} school schedule, spaced out any athletic commitments, allocated your focused focus blocks after a wind-down period, and integrated positive habit stacking seamlessly before sleeping.`
  });
});

// Helper: Generate structured wellness and advice locally if offline or lacking Gemini key
function getLocalCoachAdvice(habits: any[], commitments: any[], journals: any[], studySessions: any[], exams: any[]) {
  // Extract mood states
  const recentJournal = journals && journals.length > 0 ? journals[0] : null;
  const mood = recentJournal ? recentJournal.mood : 'good';
  const notes = recentJournal ? recentJournal.entry : '';

  let wellnessNote = 'Your schedule feels fairly balanced today. Continue executing your daily routines to cement your habits.';
  if (mood === 'stressed' || mood === 'tired') {
    wellnessNote = `I noticed you noted feeling **${mood}** in your recent reflection journal. High-intensity study blocks can easily exhaust mental RAM. Consider scheduling structural 15-minute walking intervals between classes.`;
  } else if (mood === 'excellent') {
    wellnessNote = "You are currently in a high-vitality zone! Leverage this positive momentum to tackle your highest priority school and creative habits first.";
  }

  // Study hours
  const totalStudyMinutes = (studySessions || []).reduce((acc: number, cur: any) => acc + (cur.duration || 0), 0);
  const examAlert = (exams || []).length > 0 ? `You have **${exams.length} upcoming exam(s)**, including ${exams[0].subject}. Make sure you protect focus slots for these!` : '';

  const tips = [
    "**Pre-Commitment Placement**: Set up your reading materials or gym wear the night before to reduce cognitive friction.",
    "**Intelligent Buffer Zone**: Leave 10 minutes of complete quiet screenless rest after your deep homework commitments to reset your nervous system.",
    "**Habit Bundling**: Stack your passive reading or audio-learning habits alongside simple activities like stretching, walking, or brewing tea."
  ];

  let overloadMessage = '';
  if (commitments.length + habits.length > 8) {
    overloadMessage = 'Overload Alert: You have slotted more than 8 major action blocks today. We highly recommend deferring low-priority habits to avoid mental exhaustion.';
  }

  return {
    content: `
### 👋 FlowState Wellness Diagnosis

${wellnessNote}

${examAlert}

Currently, you have accumulated **${totalStudyMinutes} minutes of focused study** this week. Keeping these chunks brief (< 45 minutes) followed by physical stretching breaks is proven to boost information retention!

Remember to schedule some hydration intervals and guard your wind-down routine at night. Your consistency is your ultimate super-power.
    `,
    tips,
    scheduleAlert: overloadMessage || null,
  };
}

// 3. Connect Express and Vite Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FlowState Backend] Running on http://localhost:${PORT}`);
  });
}

startServer();
