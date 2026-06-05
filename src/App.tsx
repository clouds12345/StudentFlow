/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Flame, CheckCircle2, Calendar, Plus, Trash2, Award, Clock,
  Bot, BookOpen, AlertCircle, Smile, Zap, ChevronLeft, ChevronRight,
  Play, Pause, RotateCcw, Check, Moon, Sun, ClipboardList,
  Target, GraduationCap, Settings, LayoutDashboard, CalendarDays,
  FileText, BarChart3, Send, Trophy, ArrowRight, HelpCircle, User, Users,
  Heart, Palette, Info
} from 'lucide-react';

import {
  Habit, Commitment, Badge, Challenge, GamificationState,
  StudySession, JournalEntry, Exam, GpaGoal, AIAdvice,
  ScheduledHabit, DailySchedule, HabitCategory, HabitFrequency, HabitPriority,
  CommitmentType, ThemeAccent, ThemeMode, StudentProfile, DashboardWidget, HabitDifficulty,
  Assignment
} from './types';

import {
  INITIAL_HABITS, INITIAL_COMMITMENTS, INITIAL_BADGES, INITIAL_CHALLENGES,
  INITIAL_STUDY_SESSIONS, INITIAL_JOURNAL_ENTRIES, INITIAL_EXAMS, INITIAL_GPA_GOAL
} from './data';

import Onboarding from './components/Onboarding';
import QuickAddFloating from './components/QuickAddFloating';
import AutoPlanMyDay from './components/AutoPlanMyDay';
import WidgetsCustomizer, { widgetGridClass } from './components/WidgetsList';
import SmartCoach from './components/SmartCoach';
import CalendarHub from './components/CalendarHub';
import CalendarPreviewStrip from './components/CalendarPreviewStrip';
import { DashboardTab } from './components/DashboardTab';

export default function App() {
  // --- SYSTEM STATES ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'habits' | 'analytics' | 'settings'>('dashboard');
  
  // Custom theme system (multiple-mode + dynamic color accents)
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem('fs_theme_mode') as ThemeMode) || 'system';
  });
  
  const [accentTheme, setAccentTheme] = useState<ThemeAccent>(() => {
    return (localStorage.getItem('fs_theme_accent') as ThemeAccent) || 'default';
  });

  // Global Accessibility Font Sizer Selection
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(() => {
    return (localStorage.getItem('fs_font_size') as 'small' | 'medium' | 'large') || 'medium';
  });

  // Settings sub-routing category state
  const [currSettingsCategory, setCurrSettingsCategory] = useState<'menu' | 'profile' | 'appearance' | 'notifications' | 'calendar' | 'accessibility' | 'privacy' | 'help'>('menu');

  // Additional accessibility states
  const [highContrastMode, setHighContrastMode] = useState<boolean>(() => {
    return localStorage.getItem('fs_high_contrast') === 'true';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    return localStorage.getItem('fs_reduced_motion') === 'true';
  });
  const [largerButtons, setLargerButtons] = useState<boolean>(() => {
    return localStorage.getItem('fs_larger_buttons') === 'true';
  });

  // Calendar preferences states
  const [weekStartDay, setWeekStartDay] = useState<'Sunday' | 'Monday' | 'Saturday'>(() => {
    return (localStorage.getItem('fs_week_start_day') as any) || 'Sunday';
  });
  const [timeFormat, setTimeFormat] = useState<'12h' | '24h'>(() => {
    return (localStorage.getItem('fs_time_format') as any) || '12h';
  });

  // Dashboard layout configuration
  const [dashboardLayout, setDashboardLayout] = useState<'simple' | 'student' | 'productivity' | 'advanced'>(() => {
    return (localStorage.getItem('fs_dashboard_layout') as any) || 'student';
  });

  // Onboarding & Guided Tour State
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    return localStorage.getItem('fs_onboarding_completed') === 'true';
  });
  const [showGuidedTour, setShowGuidedTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  // Profile data state
  const [profile, setProfile] = useState<StudentProfile>(() => {
    const local = localStorage.getItem('fs_profile');
    return local ? JSON.parse(local) : {
      name: 'Alex Rivera',
      username: 'alex_is_coding',
      avatar: 'indigo',
      gradeLevel: 'College Sophomore',
      schoolYear: '2025 - 2026'
    };
  });

  // Dashboard Widgets customizable state
  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => {
    const local = localStorage.getItem('fs_widgets');
    if (local) return JSON.parse(local);
    return [
      { id: 'streak_counter', title: '🔥 Active Streak State', visible: true, size: 'small', order: 0 },
      { id: 'xp_progress', title: '🛡️ XP Gamified Level', visible: true, size: 'small', order: 1 },
      { id: 'study_timer', title: '⏱️ Pomodoro Deep Focus Session', visible: true, size: 'small', order: 2 },
      { id: 'today_habits', title: '✅ Habits Checklist Loop', visible: true, size: 'medium', order: 3 },
      { id: 'daily_plan', title: '📅 Daily Plan Itinerary', visible: true, size: 'medium', order: 4 },
      { id: 'syllabus_exams', title: '📚 AP Syllabus Countdown', visible: true, size: 'small', order: 5 },
      { id: 'mood_tracker', title: '🧘 Day Mood Reflection', visible: true, size: 'small', order: 6 },
    ];
  });

  // Anchor selection dates (June 2, 2026 is Tuesday)
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-02');

  // Core entities synced with localStorage
  const [habits, setHabits] = useState<Habit[]>(() => {
    const local = localStorage.getItem('fs_habits');
    return local ? JSON.parse(local) : INITIAL_HABITS;
  });

  const [commitments, setCommitments] = useState<Commitment[]>(() => {
    const local = localStorage.getItem('fs_commitments');
    return local ? JSON.parse(local) : INITIAL_COMMITMENTS;
  });

  const [studySessions, setStudySessions] = useState<StudySession[]>(() => {
    const local = localStorage.getItem('fs_study_sessions');
    return local ? JSON.parse(local) : INITIAL_STUDY_SESSIONS;
  });

  const [journals, setJournals] = useState<JournalEntry[]>(() => {
    const local = localStorage.getItem('fs_journals');
    return local ? JSON.parse(local) : INITIAL_JOURNAL_ENTRIES;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const local = localStorage.getItem('fs_exams');
    return local ? JSON.parse(local) : INITIAL_EXAMS;
  });

  const [gpaGoal, setGpaGoal] = useState<GpaGoal>(() => {
    const local = localStorage.getItem('fs_gpa_goal');
    return local ? JSON.parse(local) : INITIAL_GPA_GOAL;
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const local = localStorage.getItem('fs_assignments_data');
    if (local) return JSON.parse(local);
    return [
      { id: 'as1', title: 'Calculus Ch 9 Problems', subject: 'Math', dueDate: '2026-06-03', priority: 'High', estimatedTime: 60, type: 'Assignment', completed: false },
      { id: 'as2', title: 'World History Essay Draft', subject: 'History', dueDate: '2026-06-05', priority: 'Medium', estimatedTime: 90, type: 'Project', completed: false },
      { id: 'as3', title: 'AP Chemistry Vocabulary Quiz Prep', subject: 'Chemistry', dueDate: '2026-06-04', priority: 'High', estimatedTime: 30, type: 'Quiz', completed: true },
      { id: 'as4', title: 'Physics Lab Report Electromagnetism', subject: 'Physics', dueDate: '2026-06-08', priority: 'Low', estimatedTime: 45, type: 'Assignment', completed: false },
    ];
  });

  const [dashQuickAddType, setDashQuickAddType] = useState<'none' | 'habit' | 'assignment' | 'event'>('none');
  const [dashHabitName, setDashHabitName] = useState('');
  const [dashHabitCat, setDashHabitCat] = useState<HabitCategory>('School');
  const [dashHabitFreq, setDashHabitFreq] = useState<HabitFrequency>('Daily');
  const [dashHabitDur, setDashHabitDur] = useState(20);
  const [dashHabitPri, setDashHabitPri] = useState<HabitPriority>('Medium');

  const [dashAsTitle, setDashAsTitle] = useState('');
  const [dashAsSubject, setDashAsSubject] = useState('Math');
  const [dashAsDate, setDashAsDate] = useState('2026-06-03');
  const [dashAsPriority, setDashAsPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [dashAsTime, setDashAsTime] = useState(45);
  const [dashAsType, setDashAsType] = useState<'Assignment' | 'Quiz' | 'Test' | 'Project'>('Assignment');

  const [dashEvtName, setDashEvtName] = useState('');
  const [dashEvtType, setDashEvtType] = useState<CommitmentType>('homework');
  const [dashEvtStart, setDashEvtStart] = useState('16:00');
  const [dashEvtEnd, setDashEvtEnd] = useState('17:00');
  const [dashEvtDay, setDashEvtDay] = useState('Tuesday');

  const handleDashHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashHabitName.trim()) return;
    const colors = ['indigo', 'emerald', 'purple', 'orange', 'pink', 'slate'];
    const emojis = ['📚', '🏃', '🎾', '🎨', '🧪', '💡', '🧘', '🍎', '🇬🇧', '🎹', '💻'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    handleQuickAddHabit({
      name: dashHabitName,
      category: dashHabitCat,
      frequency: dashHabitFreq,
      duration: Number(dashHabitDur),
      priority: dashHabitPri,
      difficulty: 'Medium',
      emoji: randomEmoji,
      color: randomColor
    });
    setDashHabitName('');
    setDashQuickAddType('none');
  };

  const handleDashAsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashAsTitle.trim()) return;
    const newAs: Assignment = {
      id: 'as_' + Date.now(),
      title: dashAsTitle,
      subject: dashAsSubject,
      dueDate: dashAsDate,
      priority: dashAsPriority,
      estimatedTime: Number(dashAsTime),
      type: dashAsType,
      completed: false
    };
    setAssignments(prev => [...prev, newAs]);
    setDashAsTitle('');
    setDashQuickAddType('none');
  };

  const handleDashEvtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashEvtName.trim()) return;
    handleQuickAddEvent({
      name: dashEvtName,
      type: dashEvtType,
      days: [dashEvtDay],
      startTime: dashEvtStart,
      endTime: dashEvtEnd
    });
    setDashEvtName('');
    setDashQuickAddType('none');
  };

  const [gamification, setGamification] = useState<GamificationState>(() => {
    const local = localStorage.getItem('fs_gamification');
    return local ? JSON.parse(local) : { xp: 850, level: 3, badges: INITIAL_BADGES, challenges: INITIAL_CHALLENGES };
  });

  const [dailySchedules, setDailySchedules] = useState<Record<string, ScheduledHabit[]>>(() => {
    const local = localStorage.getItem('fs_daily_schedules');
    if (local) return JSON.parse(local);
    // Seed standard planner slots for June 2, 2026
    return {
      '2026-06-02': [
        { id: 's_h1', habitId: 'h1', habitName: 'Morning Stretch & Hydration', category: 'Health', startTime: '07:00', endTime: '07:15', completed: true, duration: 15, emoji: '🧘' },
        { id: 's_h2', habitId: 'h2', habitName: 'Algebra 2 Homework Review', category: 'School', startTime: '17:30', endTime: '18:15', completed: true, duration: 45, emoji: '📚' },
        { id: 's_h3', habitId: 'h3', habitName: 'Cardio Work (Jogging)', category: 'Fitness', startTime: '18:30', endTime: '19:00', completed: false, duration: 30, emoji: '🏃' },
        { id: 's_h4', habitId: 'h4', habitName: 'Read Non-Fiction Books', category: 'Reading', startTime: '21:00', endTime: '21:20', completed: false, duration: 20, emoji: '📖' },
      ]
    };
  });

  // Pomodoro Focus Timer State
  const [pomodoroCategory, setPomodoroCategory] = useState<string>('AP Chemistry homework');
  const [timerMinutes, setTimerMinutes] = useState<number>(25);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<'study' | 'break'>('study');
  const [studyNotes, setStudyNotes] = useState<string>('');
  const [pomodoroRating, setPomodoroRating] = useState<number>(4);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Form parameters
  const [newHomeworkTitle, setNewHomeworkTitle] = useState('');
  const [homeworkList, setHomeworkList] = useState<{ id: string, title: string, due: string, priority: string, done: boolean }[]>([
    { id: 'hw1', title: 'Chem Quiz Preparation stoichiometry', due: '2026-06-05', priority: 'High', done: false },
    { id: 'hw2', title: 'AP Calculus Chapter 9 exercises', due: '2026-06-08', priority: 'Medium', done: true },
    { id: 'hw3', title: 'Spanish subjunctive grammar exercises', due: '2026-06-04', priority: 'High', done: false },
  ]);

  // Level Up overlay celebrator
  const [showLevelUpAlert, setShowLevelUpAlert] = useState(false);
  const [levelUpMsg, setLevelUpMsg] = useState('');

  // --- MAPPING THEME ACCENT COLOR CLASSES ---
  const accentMap = {
    default: {
      primary: 'indigo-600',
      hover: 'indigo-700 font-bold',
      bgBg: 'bg-indigo-600',
      borderBg: 'border-indigo-200 dark:border-indigo-850',
      text: 'text-indigo-600',
      border: 'border-indigo-500',
      shadow: 'shadow-indigo-500/10',
      gradient: 'from-indigo-600 to-violet-600',
      lightBg: 'bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400',
      lightBorder: 'border-indigo-100 dark:border-indigo-950',
    },
    forest: {
      primary: 'emerald-600',
      hover: 'emerald-700 font-bold',
      bgBg: 'bg-emerald-600',
      borderBg: 'border-emerald-250 dark:border-emerald-850',
      text: 'text-emerald-600',
      border: 'border-emerald-500',
      shadow: 'shadow-emerald-500/10',
      gradient: 'from-emerald-600 to-teal-600',
      lightBg: 'bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400',
      lightBorder: 'border-emerald-100 dark:border-emerald-950',
    },
    purple: {
      primary: 'purple-600',
      hover: 'purple-700 font-bold',
      bgBg: 'bg-purple-600',
      borderBg: 'border-purple-250 dark:border-purple-850',
      text: 'text-purple-600',
      border: 'border-purple-500',
      shadow: 'shadow-purple-500/10',
      gradient: 'from-purple-600 to-fuchsia-600',
      lightBg: 'bg-purple-50/50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400',
      lightBorder: 'border-purple-100 dark:border-purple-950',
    },
    sunset: {
      primary: 'orange-600',
      hover: 'orange-700 font-bold',
      bgBg: 'bg-orange-600',
      borderBg: 'border-orange-250 dark:border-orange-850',
      text: 'text-orange-600',
      border: 'border-orange-500',
      shadow: 'shadow-orange-500/10',
      gradient: 'from-orange-600 to-red-500',
      lightBg: 'bg-orange-50/50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400',
      lightBorder: 'border-orange-100 dark:border-orange-950',
    },
    pink: {
      primary: 'pink-600',
      hover: 'pink-700 font-bold',
      bgBg: 'bg-pink-600',
      borderBg: 'border-pink-250 dark:border-pink-850',
      text: 'text-pink-600',
      border: 'border-pink-500',
      shadow: 'shadow-pink-500/10',
      gradient: 'from-pink-600 to-rose-600',
      lightBg: 'bg-pink-50/50 dark:bg-pink-950/20 text-pink-600 dark:text-pink-400',
      lightBorder: 'border-pink-100 dark:border-pink-950',
    },
    monochrome: {
      primary: 'slate-800',
      hover: 'slate-900 font-bold',
      bgBg: 'bg-slate-800',
      borderBg: 'border-slate-300 dark:border-slate-800',
      text: 'text-slate-800 dark:text-slate-200',
      border: 'border-slate-800',
      shadow: 'shadow-slate-500/10',
      gradient: 'from-slate-700 to-slate-900',
      lightBg: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300',
      lightBorder: 'border-slate-200 dark:border-slate-800',
    }
  };

  const currentUiColors = accentMap[accentTheme];

  // --- UNIFIED RESILIENT THEME RE-CALC ENGINE ---
  useEffect(() => {
    localStorage.setItem('fs_theme_mode', themeMode);
    localStorage.setItem('fs_theme_accent', accentTheme);
    localStorage.setItem('fs_font_size', fontSize);
    localStorage.setItem('fs_high_contrast', String(highContrastMode));
    localStorage.setItem('fs_reduced_motion', String(reducedMotion));
    localStorage.setItem('fs_larger_buttons', String(largerButtons));
    localStorage.setItem('fs_week_start_day', weekStartDay);
    localStorage.setItem('fs_time_format', timeFormat);
    localStorage.setItem('fs_dashboard_layout', dashboardLayout);

    const rootElement = window.document.documentElement;

    // 1. Accessibility Font Scaling
    if (fontSize === 'small') {
      rootElement.style.fontSize = '85%'; // Compact, standard accessibility practice
    } else if (fontSize === 'large') {
      rootElement.style.fontSize = '120%'; // Large, easy-to-read accessibility size
    } else {
      rootElement.style.fontSize = '100%'; // Default, perfectly respects browser accessibility overrides
    }

    // 2. High Contrast toggle
    if (highContrastMode) {
      rootElement.classList.add('high-contrast');
    } else {
      rootElement.classList.remove('high-contrast');
    }

    // 3. Reduced Motion toggle
    if (reducedMotion) {
      rootElement.classList.add('reduced-motion');
    } else {
      rootElement.classList.remove('reduced-motion');
    }

    // 4. Color theme switcher
    const updateTheme = () => {
      if (themeMode === 'dark') {
        rootElement.classList.add('dark');
        rootElement.style.colorScheme = 'dark';
      } else if (themeMode === 'light') {
        rootElement.classList.remove('dark');
        rootElement.style.colorScheme = 'light';
      } else {
        // System Theme preference
        const matchesDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (matchesDark) {
          rootElement.classList.add('dark');
          rootElement.style.colorScheme = 'dark';
        } else {
          rootElement.classList.remove('dark');
          rootElement.style.colorScheme = 'light';
        }
      }
    };

    updateTheme();

    if (themeMode === 'system') {
      const systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemMediaQueryChange = () => updateTheme();
      systemMediaQuery.addEventListener('change', handleSystemMediaQueryChange);
      return () => systemMediaQuery.removeEventListener('change', handleSystemMediaQueryChange);
    }
  }, [themeMode, accentTheme, fontSize, highContrastMode, reducedMotion, largerButtons, weekStartDay, timeFormat, dashboardLayout]);

  // Sync state entities with LocalStorage
  useEffect(() => { localStorage.setItem('fs_profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('fs_widgets', JSON.stringify(widgets)); }, [widgets]);
  useEffect(() => { localStorage.setItem('fs_habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('fs_commitments', JSON.stringify(commitments)); }, [commitments]);
  useEffect(() => { localStorage.setItem('fs_study_sessions', JSON.stringify(studySessions)); }, [studySessions]);
  useEffect(() => { localStorage.setItem('fs_journals', JSON.stringify(journals)); }, [journals]);
  useEffect(() => { localStorage.setItem('fs_exams', JSON.stringify(exams)); }, [exams]);
  useEffect(() => { localStorage.setItem('fs_gpa_goal', JSON.stringify(gpaGoal)); }, [gpaGoal]);
  useEffect(() => { localStorage.setItem('fs_assignments_data', JSON.stringify(assignments)); }, [assignments]);
  useEffect(() => { localStorage.setItem('fs_gamification', JSON.stringify(gamification)); }, [gamification]);
  useEffect(() => { localStorage.setItem('fs_daily_schedules', JSON.stringify(dailySchedules)); }, [dailySchedules]);

  // Pomodoro timer ticking loop
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        if (timerSeconds > 0) {
          setTimerSeconds(prev => prev - 1);
        } else if (timerSeconds === 0) {
          if (timerMinutes > 0) {
            setTimerMinutes(prev => prev - 1);
            setTimerSeconds(59);
          } else {
            handleTimerExpiration();
          }
        }
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
  }, [isTimerRunning, timerMinutes, timerSeconds]);

  // --- XP GAME LOGIC ---
  const rewardXpPoints = (amount: number, reason: string) => {
    setGamification((prev) => {
      const nextXp = prev.xp + amount;
      const amountNeeded = prev.level * 300;
      if (nextXp >= amountNeeded) {
        const leftover = nextXp - amountNeeded;
        const newLevel = prev.level + 1;
        setLevelUpMsg(`Hooray! You leveled up to Level ${newLevel}! Your student streak is yielding major benefits.`);
        setShowLevelUpAlert(true);
        return {
          ...prev,
          xp: leftover,
          level: newLevel
        };
      }
      return {
        ...prev,
        xp: nextXp
      };
    });
  };

  // --- ACTIONS SYSTEM ---
  const handleTimerExpiration = () => {
    setIsTimerRunning(false);
    if (timerMode === 'study') {
      rewardXpPoints(150, 'Completed Study Pomodoro Sprint');
      const logSess: StudySession = {
        id: 'sess_' + Date.now(),
        category: pomodoroCategory,
        date: selectedDate,
        duration: 25,
        notes: studyNotes || 'Focus review completed successfully.',
        focusRating: pomodoroRating
      };
      setStudySessions(prev => [logSess, ...prev]);
      setStudyNotes('');
      // Open break period
      setTimerMode('break');
      setTimerMinutes(5);
      alert(`🎉 Excellent job! Your focus study session of 25 minutes was logged. Earned +150 XP!`);
    } else {
      setTimerMode('study');
      setTimerMinutes(25);
      alert(`🔋 Rest break finished. Ready to lock back into your flow state?`);
    }
    setTimerSeconds(0);
  };

  // Floating Action Click additions
  const handleQuickAddHabit = (h: {
    name: string;
    category: HabitCategory;
    frequency: HabitFrequency;
    duration: number;
    priority: HabitPriority;
    difficulty: HabitDifficulty;
    emoji: string;
    color: string;
  }) => {
    const freshHabit: Habit = {
      id: 'h_' + Date.now(),
      name: h.name,
      category: h.category,
      frequency: h.frequency,
      duration: h.duration,
      priority: h.priority,
      difficulty: h.difficulty,
      emoji: h.emoji,
      color: h.color,
      createdAt: new Date().toISOString(),
      history: {},
      streak: 0,
      bestStreak: 0,
      preferredTimeOfDay: 'any'
    };
    setHabits(prev => [...prev, freshHabit]);
    
    // Auto-fit new habit into current day itinerary cleanly
    const existingSlots = dailySchedules[selectedDate] || [];
    const latestStart = existingSlots.length > 0 ? existingSlots[existingSlots.length - 1].endTime : '19:00';
    const [hStr, mStr] = latestStart.split(':').map(Number);
    let nextMin = mStr + 15;
    let nextHour = hStr;
    if (nextMin >= 60) {
      nextHour += 1;
      nextMin = nextMin % 60;
    }
    const startStr = `${String(nextHour).padStart(2, '0')}:${String(nextMin).padStart(2, '0')}`;
    const endTotal = nextMin + h.duration;
    const finalMin = endTotal % 60;
    const finalHour = nextHour + Math.floor(endTotal / 60);
    const endStr = `${String(finalHour).padStart(2, '0')}:${String(finalMin).padStart(2, '0')}`;

    const newSlot: ScheduledHabit = {
      id: 'slot_' + Date.now(),
      habitId: freshHabit.id,
      habitName: freshHabit.name,
      category: freshHabit.category,
      startTime: startStr,
      endTime: endStr,
      completed: false,
      duration: freshHabit.duration,
      emoji: freshHabit.emoji,
      color: freshHabit.color
    };
    
    setDailySchedules(prev => ({
      ...prev,
      [selectedDate]: [...existingSlots, newSlot]
    }));

    rewardXpPoints(80, 'Logged custom habit configuration');
  };

  const handleQuickAddEvent = (e: {
    name: string;
    type: CommitmentType;
    days: string[];
    startTime: string;
    endTime: string;
  }) => {
    const freshCommit: Commitment = {
      id: 'cmt_' + Date.now(),
      name: e.name,
      type: e.type,
      days: e.days,
      startTime: e.startTime,
      endTime: e.endTime
    };
    setCommitments(prev => [...prev, freshCommit]);
    rewardXpPoints(60, 'Logged commitment event');
  };

  const handleQuickAddStudy = (s: {
    category: string;
    duration: number;
    notes: string;
    focusRating: number;
  }) => {
    const loggedSession: StudySession = {
      id: 'sess_' + Date.now(),
      category: s.category,
      date: selectedDate,
      duration: s.duration,
      notes: s.notes || 'Focus sprint completed.',
      focusRating: s.focusRating
    };
    setStudySessions(prev => [loggedSession, ...prev]);
    rewardXpPoints(150, 'Study review session tracked');
  };

  const handleQuickAddAssignment = (as: {
    title: string;
    subject: string;
    dueDate: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedTime: number;
    type: 'Assignment' | 'Quiz' | 'Test' | 'Project';
  }) => {
    const newAs: Assignment = {
      id: 'as_' + Date.now(),
      title: as.title,
      subject: as.subject,
      dueDate: as.dueDate,
      priority: as.priority,
      estimatedTime: as.estimatedTime,
      type: as.type,
      completed: false
    };
    setAssignments(prev => [...prev, newAs]);
    rewardXpPoints(50, 'Added upcoming homework assignment');
  };

  // Triggering the complete onboarding checklist logic
  const handleOnboardingComplete = (data: {
    schoolStart: string;
    schoolEnd: string;
    activities: string[];
    habitsToCreate: Array<{ name: string; category: HabitCategory; emoji: string; color: string; duration: number }>;
  }) => {
    // 1. Create Core School Commitment block
    const coreSchool: Commitment = {
      id: 'school_core',
      name: 'School Lecture Classes',
      type: 'school',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: data.schoolStart,
      endTime: data.schoolEnd
    };

    // 2. Map Activities to commitments
    let freshCommitments = [coreSchool];
    data.activities.forEach((act, idx) => {
      freshCommitments.push({
        id: `act_${idx}_${Date.now()}`,
        name: idx === 0 ? 'Sports & Conditioning Workouts' : 'Extracurricular Club Activity',
        type: idx === 0 ? 'sports' : 'club',
        days: ['Monday', 'Wednesday', 'Friday'],
        startTime: '15:30',
        endTime: '16:30'
      });
    });

    // 3. Populate habits state matching selected presets
    const createdHabitsList: Habit[] = data.habitsToCreate.map((p, idx) => ({
      id: `h_pre_${idx}_${Date.now()}`,
      name: p.name,
      category: p.category,
      frequency: 'Daily',
      duration: p.duration,
      priority: 'Medium',
      difficulty: 'Medium',
      emoji: p.emoji,
      color: p.color,
      createdAt: new Date().toISOString(),
      history: {},
      streak: 0,
      bestStreak: 0,
      preferredTimeOfDay: idx === 0 ? 'morning' : 'evening'
    }));

    setCommitments(freshCommitments);
    setHabits(createdHabitsList);

    // 4. Intelligently auto-populate daily schedule layout slots
    const customSlots: ScheduledHabit[] = createdHabitsList.map((h, index) => {
      const slotStart = index === 0 ? '07:00' : '18:30';
      const [hS, mS] = slotStart.split(':').map(Number);
      const totalMins = mS + h.duration;
      const endH = hS + Math.floor(totalMins / 60);
      const endM = totalMins % 60;
      const slotEnd = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
      return {
        id: `slot_pre_${index}_${Date.now()}`,
        habitId: h.id,
        habitName: h.name,
        category: h.category,
        startTime: slotStart,
        endTime: slotEnd,
        completed: false,
        duration: h.duration,
        emoji: h.emoji,
        color: h.color
      };
    });

    setDailySchedules(prev => ({
      ...prev,
      [selectedDate]: customSlots
    }));

    // Save flags
    localStorage.setItem('fs_onboarding_completed', 'true');
    setOnboardingCompleted(true);
    
    // Start Guided Tour overlay
    setShowGuidedTour(true);
    setTourStep(0);
  };

  // Smart Advisor reactive moves handler
  const handleSmartCoachShorthandAction = (actionType: 'move_reading' | 'add_workout') => {
    if (actionType === 'move_reading') {
      setDailySchedules(prev => {
        const slots = prev[selectedDate] || [];
        const adjustedSchedules = slots.map(sl => {
          if (sl.habitName.toLowerCase().includes('reading') || sl.habitName.toLowerCase().includes('read')) {
            return {
              ...sl,
              startTime: '20:00',
              endTime: '20:20'
            };
          }
          return sl;
        });
        return { ...prev, [selectedDate]: adjustedSchedules };
      });
      rewardXpPoints(40, 'Re-buffered daily reading gap');
      alert('✓ Rescheduled Reading habit slot to 8:00 PM - 8:20 PM! High precision buffering applied.');
    } else if (actionType === 'add_workout') {
      const activeSess: ScheduledHabit = {
        id: 'slot_workout_coached_' + Date.now(),
        habitId: 'coached_w',
        habitName: 'Shorthand Cardio Workout',
        category: 'Fitness',
        startTime: '17:00',
        endTime: '17:30',
        completed: false,
        duration: 30,
        emoji: '🏃',
        color: 'orange'
      };
      setDailySchedules(prev => {
        const slots = prev[selectedDate] || [];
        return {
          ...prev,
          [selectedDate]: [...slots, activeSess]
        };
      });
      rewardXpPoints(50, 'Added smart workout session');
      alert('✓ Coached Workout slot (5:00 - 5:30 PM) stacked elegantly onto your daily calendar!');
    }
  };

  const handleToggleHabitSlot = (slotId: string) => {
    setDailySchedules(prev => {
      const daySlots = prev[selectedDate] || [];
      const updated = daySlots.map(slot => {
        if (slot.id === slotId) {
          const nextStatus = !slot.completed;
          setHabits(prevHabits => prevHabits.map(h => {
            if (h.id === slot.habitId) {
              const updatedHistory = { ...h.history, [selectedDate]: nextStatus };
              let currentStreak = 0;
              const dateCursor = new Date(selectedDate);
              for (let i = 0; i < 30; i++) {
                const formatD = dateCursor.toISOString().split('T')[0];
                if (updatedHistory[formatD]) {
                  currentStreak++;
                } else if (i > 0) {
                  break;
                }
                dateCursor.setDate(dateCursor.getDate() - 1);
              }
              return {
                ...h,
                history: updatedHistory,
                streak: nextStatus ? Math.max(h.streak, currentStreak) : Math.max(0, currentStreak - 1),
                bestStreak: Math.max(h.bestStreak, currentStreak)
              };
            }
            return h;
          }));

          if (nextStatus) {
            rewardXpPoints(50, `Completed daily: ${slot.habitName}`);
          }
          return { ...slot, completed: nextStatus };
        }
        return slot;
      });
      return { ...prev, [selectedDate]: updated };
    });
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  // Streak computation helpers
  const maxActiveStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 3;
  const longestStreakEarned = habits.length > 0 ? Math.max(...habits.map(h => h.bestStreak)) : 12;

  const currentDailySlots = dailySchedules[selectedDate] || [];
  const activeCompletedCount = currentDailySlots.filter(s => s.completed).length;
  // Dynamic computed score
  const relativeProductivityScore = currentDailySlots.length > 0 
    ? Math.round((activeCompletedCount / currentDailySlots.length) * 100) 
    : 85;

  const progressPercent = relativeProductivityScore;
  const badges = gamification.badges;

  const triggerAutoPlanPlacement = (blocks: any[]) => {
    const formattedSlots: ScheduledHabit[] = blocks.map((b, idx) => ({
      id: `ai_slot_${idx}_${Date.now()}`,
      habitId: b.type === 'habit' ? 'auto_h_' + idx : 'commitment_bound',
      habitName: b.title,
      category: b.type === 'school' ? 'School' : b.type === 'sports' ? 'Fitness' : 'Custom',
      startTime: b.startTime,
      endTime: b.endTime,
      completed: false,
      duration: b.duration || 30,
      emoji: b.emoji,
      color: 'indigo'
    }));
    setDailySchedules(prev => ({
      ...prev,
      [selectedDate]: formattedSlots
    }));
    rewardXpPoints(120, 'Auto-Planned custom student day');
    setActiveTab('calendar');
    alert('🎉 Your customized day schedule has been updated! View your hourly slot list in the Schedule tab.');
  };

  // Customizer resets
  const handleResetWidgets = () => {
    setWidgets([
      { id: 'streak_counter', title: '🔥 Active Streak State', visible: true, size: 'small', order: 0 },
      { id: 'xp_progress', title: '🛡️ XP Gamified Level', visible: true, size: 'small', order: 1 },
      { id: 'study_timer', title: '⏱️ Pomodoro Deep Focus Session', visible: true, size: 'small', order: 2 },
      { id: 'today_habits', title: '✅ Habits Checklist Loop', visible: true, size: 'medium', order: 3 },
      { id: 'daily_plan', title: '📅 Daily Plan Itinerary', visible: true, size: 'medium', order: 4 },
      { id: 'syllabus_exams', title: '📚 AP Syllabus Countdown', visible: true, size: 'small', order: 5 },
      { id: 'mood_tracker', title: '🧘 Day Mood Reflection', visible: true, size: 'small', order: 6 },
    ]);
  };

  const getDifficultyColor = (diff: HabitDifficulty) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-500 font-bold';
      case 'Medium': return 'text-amber-500 font-bold';
      case 'Hard': return 'text-red-500 font-bold';
    }
  };

  const getDayNameFromDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex flex-col md:flex-row transition-all duration-300">
      
      {/* Onboarding block modal overlay if setup never completed */}
      {!onboardingCompleted && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}



      {/* GUIDED USER TOUR LAYER */}
      {showGuidedTour && (
        <div id="guided-tour-overlay" className="fixed inset-x-0 bottom-8 z-50 max-w-lg mx-auto p-4 select-none">
          <div className="bg-slate-900 border border-slate-700/90 text-white p-6 rounded-3xl shadow-2xl flex flex-col space-y-4 animate-fade-in">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-800">
              <span className="text-[10px] tracking-widest font-black text-indigo-400 uppercase">
                🚀 Guided Walkthrough (Step {tourStep + 1} of 5)
              </span>
              <button 
                onClick={() => setShowGuidedTour(false)}
                className="text-2xs uppercase tracking-wider font-extrabold text-slate-400 hover:text-white transition"
              >
                Skip Walkthrough
              </button>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <span className="text-xl">
                  {tourStep === 0 && '🏠'}
                  {tourStep === 1 && '📅'}
                  {tourStep === 2 && '✅'}
                  {tourStep === 3 && '➕'}
                  {tourStep === 4 && '⚙️'}
                </span>
                <h4 className="text-sm font-black text-white">
                  {tourStep === 0 && 'Home Dashboard'}
                  {tourStep === 1 && 'Calendar & Schedule'}
                  {tourStep === 2 && 'Habits Tracker'}
                  {tourStep === 3 && 'Quick Add floating button'}
                  {tourStep === 4 && 'Settings Panel'}
                </h4>
              </div>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                {tourStep === 0 && "This is your daily overview. It houses your current classes, active Pomodoro tasks, routines, and motivational streak statuses."}
                {tourStep === 1 && "This is where you can see your full schedule. Map student courses, student events, and configure the 'Auto-Plan' timeline builder."}
                {tourStep === 2 && "Track habits and mark them complete here. Check off micro-habits, focus routines, and deep routines to level up your XP stats."}
                {tourStep === 3 && "Quickly add habits, events, and assignments. Tap the '+' floating badge on the bottom right anytime to record new student syllabus details, homework deadlines, or focus routines."}
                {tourStep === 4 && "Customize themes, accessibility, and preferences. Set time formats, toggle dark and light presets, reset data, or re-run the tutorial whenever you need help."}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
              <button
                disabled={tourStep === 0}
                onClick={() => {
                  const prev = tourStep - 1;
                  setTourStep(prev);
                  if (prev === 0) setActiveTab('dashboard');
                  else if (prev === 1) setActiveTab('calendar');
                  else if (prev === 2) setActiveTab('habits');
                  else if (prev === 3) setActiveTab('dashboard');
                  else if (prev === 4) setActiveTab('settings');
                }}
                className={`text-2xs font-extrabold uppercase tracking-wider transition ${
                  tourStep === 0 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white'
                }`}
              >
                Back
              </button>

              <div className="flex space-x-1.5 matches-step">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span 
                    key={i} 
                    className={`h-2 w-2 rounded-full transition-all duration-300 ${
                      tourStep === i ? 'bg-indigo-500 scale-125' : 'bg-slate-700'
                    }`} 
                  />
                ))}
              </div>

              <button
                onClick={() => {
                  if (tourStep < 4) {
                    const next = tourStep + 1;
                    setTourStep(next);
                    if (next === 0) setActiveTab('dashboard');
                    else if (next === 1) setActiveTab('calendar');
                    else if (next === 2) setActiveTab('habits');
                    else if (next === 3) setActiveTab('dashboard');
                    else if (next === 4) setActiveTab('settings');
                  } else {
                    setShowGuidedTour(false);
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-2xs uppercase font-black tracking-wider rounded-xl transition-all duration-300 shadow-md transform active:scale-95"
              >
                {tourStep < 4 ? 'Next' : 'Finish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE TOP HEADER BAR */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 select-none shrink-0">
        <div className="flex items-center space-x-2">
          <span className={`h-8 w-8 rounded-lg flex items-center justify-center text-white bg-gradient-to-tr ${currentUiColors.gradient} shadow-md`}>
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <h1 className="text-xs font-black tracking-tight text-slate-800 dark:text-white uppercase">
            StudentFlow
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 p-1 px-2.5 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-150 dark:border-slate-850 text-[10px] font-extrabold rounded-xl">
            <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-500" />
            <span>Streak: {maxActiveStreak}d</span>
          </div>
        </div>
      </div>

      {/* --- SIDEBAR NAVIGATION BAR (REDUCED PER REQUIREMENT) --- */}
      <aside className="hidden md:flex w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-850 p-5 flex-col justify-between shrink-0 select-none">
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-150 dark:border-slate-800">
            <span className={`h-9 w-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-tr ${currentUiColors.gradient} shadow-md`}>
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-800 dark:text-white uppercase">
                StudentFlow
              </h1>
              <p className="text-[10px] text-slate-400 font-bold tracking-wider">FlowState Academic Planner</p>
            </div>
          </div>

          {/* Core Sidebar Nav list */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-tight transition ${
                activeTab === 'dashboard'
                  ? `${currentUiColors.lightBg} bg-indigo-50/50`
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>🏠 Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-tight transition ${
                activeTab === 'calendar'
                  ? `${currentUiColors.lightBg} bg-indigo-50/50`
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              <span>📅 Schedule</span>
            </button>

            <button
              onClick={() => setActiveTab('habits')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-tight transition ${
                activeTab === 'habits'
                  ? `${currentUiColors.lightBg} bg-indigo-50/50`
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              <span>✅ Habits</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-tight transition ${
                activeTab === 'settings'
                  ? `${currentUiColors.lightBg} bg-indigo-50/50`
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>⚙️ Settings</span>
            </button>
          </nav>
        </div>

        {/* Minimalist Profile Indicator card */}
        <div className="hidden md:flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-950/20 rounded-2xl border border-slate-100 dark:border-slate-800">
          <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold font-mono">
            {profile.name.substring(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">{profile.name}</p>
            <p className="text-[10px] text-slate-400 capitalize truncate font-semibold">{profile.gradeLevel}</p>
          </div>
        </div>

      </aside>

      {/* --- MOBILE THUMB-FRIENDLY BOTTOM NAVIGATION BAR --- */}
      <div className="md:hidden fixed bottom-1 left-0 right-0 z-45 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-2 px-4 pb-4.5 flex justify-between items-center shadow-lg select-none">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-2 transition active:scale-95 duration-200 ${
            activeTab === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span className="text-[10px] font-black">{fontSize === 'small' ? 'Home' : fontSize === 'large' ? 'Dashboard' : 'Home'}</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-2 transition active:scale-95 duration-200 ${
            activeTab === 'calendar' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'
          }`}
        >
          <CalendarDays className="h-5 w-5" />
          <span className="text-[10px] font-black">Calendar</span>
        </button>

        {/* Floating Add Trigger Button */}
        <button
          onClick={() => {
            const btn = document.getElementById('quick-add-trigger-btn');
            if (btn) btn.click();
          }}
          className={`flex flex-col items-center justify-center h-12 w-12 rounded-full -mt-6 bg-gradient-to-tr ${currentUiColors.gradient} text-white shadow-xl active:scale-90 transition-all duration-300 transform`}
        >
          <Plus className="h-6 w-6 stroke-[3]" />
        </button>

        <button
          onClick={() => setActiveTab('habits')}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-2 transition active:scale-95 duration-200 ${
            activeTab === 'habits' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span className="text-[10px] font-black">Habits</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-2 transition active:scale-95 duration-200 ${
            activeTab === 'settings' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Settings className="h-5 w-5" />
          <span className="text-[10px] font-black">Profile</span>
        </button>
      </div>

      {/* --- MAIN PAGE CONTENT COLUMN --- */}
      <main className="flex-1 p-6 pb-24 md:pb-6 space-y-6 max-w-7xl mx-auto w-full overflow-y-auto">
        
        {/* TOP STATUS APP BAR */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-850 select-none">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <span>{activeTab === 'dashboard' && '🏠 Dashboard'}</span>
              <span>{activeTab === 'calendar' && '📅 Schedule & Itinerary'}</span>
              <span>{activeTab === 'habits' && '✅ Habits list'}</span>
              <span>{activeTab === 'settings' && '⚙️ Settings'}</span>
            </h2>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              Active anchor schedule date: <strong className="text-slate-700 dark:text-slate-200">{selectedDate} (Tuesday)</strong>
            </p>
          </div>

          <div className="flex items-center space-x-3">
            
            {/* System UI Theme Toggles buttons */}
            <div className="flex bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-xl p-1 select-none">
              <button
                onClick={() => setThemeMode('light')}
                className={`p-1.5 rounded-lg transition ${themeMode === 'light' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30' : 'text-slate-400'}`}
                title="Force Light Mode"
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setThemeMode('dark')}
                className={`p-1.5 rounded-lg transition ${themeMode === 'dark' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30' : 'text-slate-400'}`}
                title="Force Dark Mode"
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setThemeMode('system')}
                className={`p-1.5 px-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-[9px] font-extrabold transition ${themeMode === 'system' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}
                title="Sync with System Theme"
              >
                System
              </button>
            </div>

            {/* Micro Gamification Metrics badge */}
            <div className="flex items-center space-x-1.5 p-1 px-3 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-950 text-xs font-extrabold rounded-2xl">
              <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
              <span>{maxActiveStreak} Day Streak</span>
            </div>

          </div>
        </header>

        {/* ======================================= */}
        {/* TAB 1: DASHBOARD (ADJUSTABLE BENTO GRID) */}
        {/* ======================================= */}
        {activeTab === 'dashboard' && (
          <DashboardTab
            profile={profile}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            weekStartDay={weekStartDay}
            dailySchedules={dailySchedules}
            commitments={commitments}
            assignments={assignments}
            setAssignments={setAssignments}
            maxActiveStreak={maxActiveStreak}
            widgets={widgets}
            studySessions={studySessions}
            gpaGoal={gpaGoal}
            timerMinutes={timerMinutes}
            setTimerMinutes={setTimerMinutes}
            timerSeconds={timerSeconds}
            setTimerSeconds={setTimerSeconds}
            isTimerRunning={isTimerRunning}
            setIsTimerRunning={setIsTimerRunning}
            timerMode={timerMode}
            setTimerMode={setTimerMode}
            pomodoroCategory={pomodoroCategory}
            setPomodoroCategory={setPomodoroCategory}
            dashboardLayout={dashboardLayout}
            handleToggleHabitSlot={handleToggleHabitSlot}
            handleSmartCoachShorthandAction={handleSmartCoachShorthandAction}
            rewardXpPoints={rewardXpPoints}
          />
        )}
        {false && (() => {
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

          // Calculate current and next activity
          // Let's assume current time is 15:30 (typical student weekday sports/homework block), or get the real hours and mins
          const getItineraryStates = () => {
            const now = new Date();
            const currentHrMin = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            
            // Find current active item
            const current = sortedDayItinerary.find(item => item.startTime <= currentHrMin && item.endTime >= currentHrMin);
            // Find next upcoming item
            const next = sortedDayItinerary.find(item => item.startTime > currentHrMin);
            
            return {
              current: current || sortedDayItinerary[0] || null,
              next: next || (current ? null : sortedDayItinerary[1]) || null,
              currentHrMin
            };
          };

          const { current, next } = getItineraryStates();
          const incompleteCount = sortedDayItinerary.filter(i => !i.completed).length;

          // Habit completion progress for selected date
          const totalHabitsCount = dayHabitsForItinerary.length;
          const completedHabitsCount = dayHabitsForItinerary.filter(h => h.completed).length;
          const habitProgressVal = totalHabitsCount > 0 ? Math.round((completedHabitsCount / totalHabitsCount) * 100) : 0;
          
          // Filter next 3-5 incomplete assignments
          const filteredUpcomingAssignments = assignments.filter(as => !as.completed).slice(0, 4);

          return (
            <div className="space-y-6">
              
              {/* TOP HEADER: GREETING & GENERAL OVERVIEWS */}
              <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 border border-indigo-900/40 shadow-xl select-none relative overflow-hidden">
                <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h1 id="dashboard-greeting" className="text-2xl md:text-3xl font-black tracking-tight text-white">
                      👋 Good morning, {profile.name}!
                    </h1>
                    <p className="text-indigo-200/80 text-xs font-semibold mt-2 max-w-xl">
                      Let's build consistent habits and organize your study load. Today's target anchors: {dayName} schedule.
                    </p>
                  </div>
                  
                  {/* High contrast score cards */}
                  <div className="flex gap-4">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[110px] text-center">
                      <p className="text-[10px] font-black text-indigo-200 uppercase tracking-wider">🔥 Streak</p>
                      <p className="text-2xl font-black text-white mt-1">{maxActiveStreak} Days</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 min-w-[115px] text-center">
                      <p className="text-[10px] font-black text-emerald-200 uppercase tracking-wider">📈 Productivity</p>
                      <p className="text-2xl font-black text-white mt-1">{totalHabitsCount > 0 ? `${habitProgressVal}%` : '100%'}</p>
                    </div>
                  </div>
                </div>

                {/* TODAY HABIT PROGRESS ACCENT BAR */}
                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center text-xs mb-1.5 font-bold text-indigo-100">
                    <span>Today's Habits Progress Checklist</span>
                    <span className="font-extrabold">{completedHabitsCount}/{totalHabitsCount} completed</span>
                  </div>
                  <div className="w-full bg-white/15 h-3 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-300"
                      style={{ width: `${totalHabitsCount > 0 ? habitProgressVal : 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 2-COLUMN MAIN CONTENT DASHBOARD */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* COLUMN 1 & 2: TODAY SCHEDULE OVERVIEW */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Section 1: Today's Schedule (Largest Section) */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
                    <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                      <div>
                        <h2 className="text-base font-black text-slate-800 dark:text-slate-100">📅 Today's Schedule Overview</h2>
                        <p className="text-[10px] text-slate-400 font-semibold">Your class times and student commitments at a glance.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('calendar')}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-black hover:underline"
                      >
                        Adjust Itinerary
                      </button>
                    </div>

                    {/* CURRENT & NEXT ACTIVITY BLOCKS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      
                      {/* Current Activity */}
                      <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-slate-850 border border-indigo-100/50 dark:border-slate-800 flex flex-col justify-between min-h-[110px]">
                        <div>
                          <span className="text-[9px] uppercase font-black text-indigo-600 dark:text-indigo-400 bg-indigo-100/50 dark:bg-indigo-950/40 px-2.5 py-0.5 rounded-md">
                            ⚡ Current activity
                          </span>
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 mt-2.5 truncate">
                            {current ? current.name : 'No active sessions'}
                          </h4>
                        </div>
                        {current && (
                          <p className="text-[10px] text-slate-400 font-semibold mt-1">
                            ⏰ {current.startTime} — {current.endTime} ({current.type})
                          </p>
                        )}
                      </div>

                      {/* Next Activity */}
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/50 border border-slate-100 dark:border-slate-800 flex flex-col justify-between min-h-[110px]">
                        <div>
                          <span className="text-[9px] uppercase font-black text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md">
                            👉 Next activity
                          </span>
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 mt-2.5 truncate">
                            {next ? next.name : 'All commitments finished'}
                          </h4>
                        </div>
                        {next && (
                          <p className="text-[10px] text-slate-400 font-semibold mt-1">
                            ⏰ {next.startTime} — {next.endTime} ({next.type})
                          </p>
                        )}
                      </div>

                    </div>

                    {/* List of remaining tasks/events today */}
                    <div>
                      <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500 mb-3 block">
                        📋 Remaining Today ({incompleteCount} blocks remaining)
                      </h4>
                      
                      {sortedDayItinerary.length === 0 ? (
                        <p className="text-xs text-slate-400 italic text-center py-6">
                          No schedule elements set for today. Navigate to Calendar to map commitments!
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {sortedDayItinerary.map((item) => {
                            const isHabit = item.itemType === 'habit';
                            return (
                              <div 
                                key={item.id} 
                                className={`p-3 rounded-xl border flex items-center justify-between text-xs transition ${
                                  item.completed 
                                    ? 'bg-slate-50 dark:bg-slate-850 border-slate-100 dark:border-slate-800/65 opacity-60' 
                                    : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800 hover:border-indigo-200'
                                }`}
                              >
                                <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                                  <span className="text-xs">
                                    {isHabit ? '🟢' : '🔵'}
                                  </span>
                                  <div className="min-w-0">
                                    <p className={`font-extrabold truncate ${item.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                                      {item.name}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-semibold mt-0.5">
                                      ⏰ {item.startTime} — {item.endTime} • {item.type}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center space-x-2 ml-4">
                                  {isHabit ? (
                                    <button 
                                      onClick={() => handleToggleHabitSlot(item.id)}
                                      className={`px-3 py-1 text-[10px] uppercase font-black tracking-tight rounded-lg transition ${
                                        item.completed 
                                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                                          : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400'
                                      }`}
                                    >
                                      {item.completed ? 'Completed' : 'Complete'}
                                    </button>
                                  ) : (
                                    <span className="text-[10px] font-bold text-blue-500 uppercase">Commitment</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>

                </div>

                {/* COLUMN 3: RIGHT PANEL (HABITS, ASSIGNMENTS & QUICK ADD) */}
                <div className="space-y-6">
                  
                  {/* Section 2: Today's Habits Checklist */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-150 mb-3 flex items-center justify-between">
                      <span>✅ Today's Habits</span>
                      <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-tight">{dayHabitsForItinerary.length} listed</span>
                    </h3>
                    
                    {dayHabitsForItinerary.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4 text-center">
                        No habits scheduled for today. Fill schedule via Calendar or Quick Add under!
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {dayHabitsForItinerary.map((slot) => (
                          <div 
                            key={slot.id}
                            onClick={() => handleToggleHabitSlot(slot.id)}
                            className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer select-none transition ${
                              slot.completed 
                                ? 'bg-emerald-50/30 border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/10 opacity-70' 
                                : 'bg-slate-50 dark:bg-slate-850 hover:bg-slate-100'
                            }`}
                          >
                            <span className={`text-xs font-black truncate ${slot.completed ? 'line-through text-slate-450 dark:text-slate-500' : 'text-slate-750 dark:text-slate-200'}`}>
                              {slot.name}
                            </span>
                            <div className={`h-4.5 w-4.5 rounded flex items-center justify-center border ${slot.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'}`}>
                              {slot.completed && <Check className="h-3 w-3 stroke-[3]" />}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Section 3: Upcoming Homework / Assignments */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-150 mb-3 flex items-center justify-between">
                      <span>📝 Upcoming Assignments</span>
                      <span className="text-[10px] font-semibold text-slate-450">{assignments.filter(a => !a.completed).length} remaining</span>
                    </h3>

                    {filteredUpcomingAssignments.length === 0 ? (
                      <p className="text-xs text-slate-450 italic py-4 text-center">No assignments left in the queue. Good job!</p>
                    ) : (
                      <div className="space-y-2">
                        {filteredUpcomingAssignments.map((as) => (
                          <div key={as.id} className="p-3 bg-slate-50 dark:bg-slate-850/40 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between">
                            <div className="min-w-0 pr-2">
                              <p className="text-[8px] font-black uppercase text-rose-500">🚨 {as.priority} PRIORITY • {as.subject}</p>
                              <p className="text-xs font-black text-slate-800 dark:text-slate-100 truncate mt-0.5">{as.title}</p>
                              <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Due: {as.dueDate} ({as.estimatedTime}m study block)</p>
                            </div>
                            <button
                              onClick={() => {
                                setAssignments(prev => prev.map(a => a.id === as.id ? { ...a, completed: true } : a));
                              }}
                              className="p-1 h-7 w-7 rounded bg-white dark:bg-slate-900 border border-slate-150 hover:bg-emerald-50 hover:text-emerald-500 transition shadow-xs flex items-center justify-center text-slate-400"
                              title="Mark Done"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Section 4: Quick Add Action Buttons */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-150 mb-2.5">➕ Quick Add Actions</h3>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setDashQuickAddType(dashQuickAddType === 'habit' ? 'none' : 'habit')}
                        className={`flex-1 py-3 text-[10px] uppercase font-black rounded-xl border transition cursor-pointer ${
                          dashQuickAddType === 'habit' 
                            ? 'bg-emerald-600 text-white border-emerald-600' 
                            : 'bg-emerald-50 text-emerald-650 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 border-transparent'
                        }`}
                      >
                        Habit
                      </button>
                      <button 
                        onClick={() => setDashQuickAddType(dashQuickAddType === 'event' ? 'none' : 'event')}
                        className={`flex-1 py-3 text-[10px] uppercase font-black rounded-xl border transition cursor-pointer ${
                          dashQuickAddType === 'event' 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-blue-50 text-blue-650 hover:bg-blue-100 dark:bg-blue-950/20 dark:text-blue-400 border-transparent'
                        }`}
                      >
                        Event
                      </button>
                      <button 
                        onClick={() => setDashQuickAddType(dashQuickAddType === 'assignment' ? 'none' : 'assignment')}
                        className={`flex-1 py-3 text-[10px] uppercase font-black rounded-xl border transition cursor-pointer ${
                          dashQuickAddType === 'assignment' 
                            ? 'bg-rose-600 text-white border-rose-600' 
                            : 'bg-rose-50 text-rose-650 hover:bg-rose-100 dark:bg-rose-950/20 dark:text-rose-400 border-transparent'
                        }`}
                      >
                        Assignment
                      </button>
                    </div>

                    {/* EXPANDING QUICK-ADD FORMS */}
                    {dashQuickAddType !== 'none' && (
                      <div className="border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/30 p-3.5 rounded-2xl mt-4 select-none">
                        
                        {/* 1. HABIT QUICK ADD FORM */}
                        {dashQuickAddType === 'habit' && (
                          <form onSubmit={handleDashHabitSubmit} className="space-y-3">
                            <h4 className="text-[10px] uppercase font-extrabold text-emerald-500">Add New Habit Loop</h4>
                            <div>
                              <input 
                                type="text"
                                required
                                placeholder="Habit Title (e.g. Read Physics)"
                                value={dashHabitName}
                                onChange={(e) => setDashHabitName(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div>
                                <select 
                                  value={dashHabitCat}
                                  onChange={(e) => setDashHabitCat(e.target.value as HabitCategory)}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs"
                                >
                                  {['School', 'Health', 'Fitness', 'Reading', 'Personal Growth', 'Creative', 'Custom'].map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <input 
                                  type="number"
                                  min="5"
                                  placeholder="Minutes (e.g. 20)"
                                  value={dashHabitDur}
                                  onChange={(e) => setDashHabitDur(Number(e.target.value))}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs"
                                />
                              </div>
                            </div>
                            <button type="submit" className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition cursor-pointer">
                              Save Habit Block
                            </button>
                          </form>
                        )}

                        {/* 2. EVENT QUICK ADD FORM */}
                        {dashQuickAddType === 'event' && (
                          <form onSubmit={handleDashEvtSubmit} className="space-y-3">
                            <h4 className="text-[10px] uppercase font-extrabold text-blue-500">Log Daily Commitment</h4>
                            <div>
                              <input 
                                type="text"
                                required
                                placeholder="Commitment (e.g. Football practice)"
                                value={dashEvtName}
                                onChange={(e) => setDashEvtName(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                              <div>
                                <select 
                                  value={dashEvtType}
                                  onChange={(e) => setDashEvtType(e.target.value as CommitmentType)}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs"
                                >
                                  <option value="school">🏫 School</option>
                                  <option value="homework">📝 Homework</option>
                                  <option value="sports">🎾 Sports</option>
                                  <option value="club">👥 Club</option>
                                  <option value="work">💼 Work</option>
                                  <option value="other">✨ Other</option>
                                </select>
                              </div>
                              <div>
                                <select 
                                  value={dashEvtDay}
                                  onChange={(e) => setDashEvtDay(e.target.value)}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs"
                                >
                                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                              <div>
                                <label className="text-[8px] text-slate-400 font-bold uppercase">Start Time</label>
                                <input type="text" value={dashEvtStart} onChange={(e) => setDashEvtStart(e.target.value)} className="w-full p-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-center" />
                              </div>
                              <div>
                                <label className="text-[8px] text-slate-400 font-bold uppercase">End Time</label>
                                <input type="text" value={dashEvtEnd} onChange={(e) => setDashEvtEnd(e.target.value)} className="w-full p-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-center" />
                              </div>
                            </div>
                            <button type="submit" className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition cursor-pointer">
                              Save Commitment
                            </button>
                          </form>
                        )}

                        {/* 3. ASSIGNMENT QUICK ADD FORM */}
                        {dashQuickAddType === 'assignment' && (
                          <form onSubmit={handleDashAsSubmit} className="space-y-3">
                            <h4 className="text-[10px] uppercase font-extrabold text-rose-500">Add Academic Task</h4>
                            <div>
                              <input 
                                type="text"
                                required
                                placeholder="Task Name (e.g. Calculus Ch 8)"
                                value={dashAsTitle}
                                onChange={(e) => setDashAsTitle(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                              <div>
                                <input 
                                  type="text"
                                  placeholder="Subject (e.g. Physics)"
                                  value={dashAsSubject}
                                  onChange={(e) => setDashAsSubject(e.target.value)}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs"
                                />
                              </div>
                              <div>
                                <select 
                                  value={dashAsPriority} 
                                  onChange={(e) => setDashAsPriority(e.target.value as 'High' | 'Medium' | 'Low')}
                                  className="w-full p-1.5 border border-slate-200 dark:border-slate-850 rounded bg-white dark:bg-slate-900 text-xs font-bold text-rose-500"
                                >
                                  <option value="High">🔴 High Pri</option>
                                  <option value="Medium">🟡 Medium Pri</option>
                                  <option value="Low">🟢 Low Pri</option>
                                </select>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                              <div>
                                <label className="text-[8px] text-slate-400 font-bold uppercase">Estimated Mins</label>
                                <input type="number" min="5" value={dashAsTime} onChange={(e) => setDashAsTime(Number(e.target.value))} className="w-full p-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-center" />
                              </div>
                              <div>
                                <label className="text-[8px] text-slate-400 font-bold uppercase">Due Date</label>
                                <input type="date" value={dashAsDate} onChange={(e) => setDashAsDate(e.target.value)} className="w-full p-1 border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-center" />
                              </div>
                            </div>
                            <button type="submit" className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition cursor-pointer">
                              Save Task
                            </button>
                          </form>
                        )}

                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* Smart Assistant Section */}
              <div className="space-y-4 select-none">
                <h3 className="text-lg font-black text-slate-800 dark:text-slate-200">🤖 Smart Student AI Assistant</h3>
                <SmartCoach 
                  streakDays={maxActiveStreak}
                  onSuggestAction={handleSmartCoachShorthandAction} 
                />
              </div>

            </div>
          );
        })()}

        {/* ======================================= */}
        {/* TAB 2: SCHEDULE (CALENDAR & AUTO PLAN) */}
        {/* ======================================= */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            
            {/* AutoPlan flagship scheduling workspace */}
            <AutoPlanMyDay 
              initialHabits={habits.map(h => ({ name: h.name, emoji: h.emoji, duration: h.duration }))} 
              onAcceptPlan={triggerAutoPlanPlacement} 
            />

            {/* Comprehensive Interactive Calendar Hub */}
            <CalendarHub 
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              commitments={commitments}
              setCommitments={setCommitments}
              dailySchedules={dailySchedules}
              setDailySchedules={setDailySchedules}
              habits={habits}
              exams={exams}
              setExams={setExams}
              accentTheme={accentTheme}
              rewardXpPoints={rewardXpPoints}
              fontSize={fontSize}
              setFontSize={setFontSize}
              assignments={assignments}
              setAssignments={setAssignments}
            />

          </div>
        )}

        {/* ======================================= */}
        {/* TAB 3: HABITS MANAGEMENT AREA */}
        {/* ======================================= */}
        {activeTab === 'habits' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 select-none">
            
            {/* Habits list displaying categories and priorities */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-md lg:col-span-2">
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-white mb-2">My Routine Habits</h4>
              <p className="text-[11px] text-slate-400 mb-4 font-semibold leading-normal">
                Manage your recurring habits. Tweak your preferences to align with your school schedules.
              </p>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                {habits.map((habit) => {
                  return (
                    <div key={habit.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="flex items-center space-x-3.5">
                        <span className="text-xl bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm leading-none border">
                          {habit.emoji}
                        </span>
                        <div>
                          <h5 className="text-xs font-black text-slate-800 dark:text-slate-100">{habit.name}</h5>
                          <div className="flex gap-2 items-center mt-1 text-[9px] text-slate-400 font-bold">
                            <span>⏱️ {habit.duration} mins</span>
                            <span>•</span>
                            <span className="capitalize">{habit.frequency}</span>
                            <span>•</span>
                            <span className={getDifficultyColor(habit.difficulty)}>
                              {habit.difficulty} level
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => deleteHabit(habit.id)}
                          className="text-slate-400 hover:text-red-500 p-2 rounded-xl"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Helper card */}
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-3xl p-6 text-indigo-800 dark:text-indigo-300 space-y-4">
              <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border w-fit leading-none shadow-sm">
                <Palette className="h-5 w-5 text-indigo-500" />
              </div>
              <h5 className="font-extrabold text-sm">Healthy Routine Consistency</h5>
              <p className="text-xs leading-relaxed font-semibold">
                To build balanced student habits, organize your day into intentional block sizes:
              </p>
              <ul className="text-xs space-y-1.5 pl-4 list-disc font-bold opacity-80">
                <li>🟢 <strong>Micro-habits (Easy):</strong> 5-15 minute rituals like drinking water, keeping clean desks, or light stretches.</li>
                <li>🟡 <strong>Focus routines (Medium):</strong> 15-30 minute blocks such as language review session or short cardio workouts.</li>
                <li>🔴 <strong>Deep routines (Hard):</strong> 30-60 minute comprehensive study blocks or heavy training.</li>
              </ul>
              <div className="p-3 bg-white/70 dark:bg-slate-900/50 rounded-xl border text-[10px] text-slate-400 font-bold flex items-center space-x-1.5">
                <Info className="h-3.5 w-3.5" />
                <span>Tip: Fit habits around your classes in the calendar planner tab.</span>
              </div>
            </div>

          </div>
        )}

        {/* ======================================= */}
        {/* TAB 5: SETTINGS & TARGET CONTEXT AREA */}
        {/* ======================================= */}
        {/* ======================================= */}
        {/* TAB 5: SETTINGS & TARGET CONTEXT AREA */}
        {/* ======================================= */}
        {activeTab === 'settings' && (
          <div className="space-y-6 select-none animate-fade-in">
            
            {/* Header / Subpage title card with Back button */}
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                {currSettingsCategory !== 'menu' && (
                  <button
                    onClick={() => setCurrSettingsCategory('menu')}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl text-xs font-black text-indigo-600 dark:text-indigo-400 transition"
                  >
                    <span>←</span>
                    <span className="hidden sm:inline">Back</span>
                  </button>
                )}
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    {currSettingsCategory === 'menu' && '⚙️ Control Center Categories'}
                    {currSettingsCategory === 'profile' && '👤 Personal Profile Details'}
                    {currSettingsCategory === 'appearance' && '🎨 Theme & Layout Appearance'}
                    {currSettingsCategory === 'notifications' && '🔔 Notification Alerts'}
                    {currSettingsCategory === 'calendar' && '📅 Calendar & Time Settings'}
                    {currSettingsCategory === 'accessibility' && '♿ Accessibility & Formatting'}
                    {currSettingsCategory === 'privacy' && '🔒 Privacy & Storage Reset'}
                    {currSettingsCategory === 'help' && '❓ Support & User Guides'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {currSettingsCategory === 'menu' && 'Tap a category list below to configure your custom preferences.'}
                    {currSettingsCategory === 'profile' && 'Update student details and high-contrast avatar overlays.'}
                    {currSettingsCategory === 'appearance' && 'Sync dark modes, accent color lists, and select layout presets.'}
                    {currSettingsCategory === 'notifications' && 'Configure custom alerts, ticking cues, or sound alerts.'}
                    {currSettingsCategory === 'calendar' && 'Control default view types, start days and hour standards.'}
                    {currSettingsCategory === 'accessibility' && 'Adjust text scales, high contrast levels, and interactive targets.'}
                    {currSettingsCategory === 'privacy' && 'Download local schedules as JSON backup, or wipe local caches.'}
                    {currSettingsCategory === 'help' && 'Review FAQs, platform features or re-run user walk-throughs.'}
                  </p>
                </div>
              </div>

              {currSettingsCategory !== 'menu' && (
                <button
                  type="button"
                  onClick={() => setCurrSettingsCategory('menu')}
                  className="text-xs text-indigo-500 font-bold hover:underline"
                >
                  Settings Categories Menu
                </button>
              )}
            </div>

            {/* CATEGORY 0: MENU HUB SELECTION */}
            {currSettingsCategory === 'menu' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Profile Card */}
                <button
                  onClick={() => setCurrSettingsCategory('profile')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-indigo-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4">
                    <User className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">👤 Student Profile</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">Alex Rivera • College Sophomore Sophomore level, avatar choices</p>
                </button>

                {/* Appearance Card */}
                <button
                  onClick={() => setCurrSettingsCategory('appearance')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-emerald-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
                    <Palette className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">🎨 Theme & Layouts</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">
                    Accent colors, Light/Dark switches, Dashboard layout: <strong className="capitalize text-emerald-500">{dashboardLayout}</strong>
                  </p>
                </button>

                {/* Calendar Card */}
                <button
                  onClick={() => setCurrSettingsCategory('calendar')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-blue-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 rounded-2xl flex items-center justify-center mb-4">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">📅 Calendar & Time</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">
                    Week Start Day ({weekStartDay}), {timeFormat} format views
                  </p>
                </button>

                {/* Accessibility Card */}
                <button
                  onClick={() => setCurrSettingsCategory('accessibility')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-amber-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">♿ Accessibility</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">
                    Text Size: <strong className="capitalize text-amber-500">{fontSize}</strong>, High Contrast, Motion inhibitors, larger targets
                  </p>
                </button>

                {/* Notifications Card */}
                <button
                  onClick={() => setCurrSettingsCategory('notifications')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-purple-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 rounded-2xl flex items-center justify-center mb-4">
                    <Flame className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">🔔 Notifications</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">Classes alarm, Habit reminder pings, streaks multipliers</p>
                </button>

                {/* Privacy & Data Card */}
                <button
                  onClick={() => setCurrSettingsCategory('privacy')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-rose-450 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-rose-50 text-rose-650 dark:bg-rose-950/40 dark:text-rose-400 rounded-2xl flex items-center justify-center mb-4">
                    <Target className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">🔒 Privacy & Data</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">Backup schedule itinerary to JSON, local storage reset wipes</p>
                </button>

                {/* Support FAQ Card */}
                <button
                  onClick={() => setCurrSettingsCategory('help')}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-3xl hover:border-sky-400 transition text-left active:scale-98"
                >
                  <div className="h-10 w-10 bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 rounded-2xl flex items-center justify-center mb-4">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">❓ Support Help Center</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1.5 leading-normal">Consult platform FAQs, guided onboarding tours, credits</p>
                </button>

              </div>
            )}

            {/* CATEGORY 1: Profile Detail configuration view */}
            {currSettingsCategory === 'profile' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Full Student Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border rounded-xl text-xs"
                      value={profile.name}
                      onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Username Handle</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border rounded-xl text-xs"
                      value={profile.username}
                      onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Grade Level</label>
                    <select
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border rounded-xl text-xs"
                      value={profile.gradeLevel}
                      onChange={(e) => setProfile(prev => ({ ...prev, gradeLevel: e.target.value }))}
                    >
                      <option value="High School Junior">Junior (11th)</option>
                      <option value="High School Senior">Senior (12th)</option>
                      <option value="College Freshman">College Freshman</option>
                      <option value="College Sophomore">College Sophomore</option>
                      <option value="College Junior">College Junior</option>
                      <option value="College Senior">College Senior</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Academic Session Period</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border rounded-xl text-xs"
                      value={profile.schoolYear}
                      onChange={(e) => setProfile(prev => ({ ...prev, schoolYear: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Sub-avatar choosing rows */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Avatar color identifier</label>
                  <div className="flex gap-2">
                    {['indigo', 'emerald', 'amber', 'rose', 'purple', 'slate'].map((avCol) => (
                      <button
                        key={avCol}
                        onClick={() => setProfile(prev => ({ ...prev, avatar: avCol }))}
                        className={`capitalize px-3.5 py-2 rounded-xl text-2xs font-extrabold border transition ${
                          profile.avatar === avCol
                            ? 'bg-indigo-650 bg-indigo-50 border-indigo-500 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 font-extrabold'
                            : 'bg-slate-50 border-transparent text-slate-500'
                        }`}
                      >
                        {avCol}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CATEGORY 2: Appearance & dashboard preset layouts */}
            {currSettingsCategory === 'appearance' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
                
                {/* 1. Theme mode select light / dark / system */}
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Theme Mode Standard</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['light', 'dark', 'system'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setThemeMode(mode)}
                        className={`p-3 rounded-xl border text-xs font-bold uppercase transition text-center ${
                          themeMode === mode
                            ? 'bg-indigo-600 border-indigo-600 text-white font-black'
                            : 'bg-slate-50 dark:bg-slate-850 border-transparent text-slate-500'
                        }`}
                      >
                        {mode} Mode
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Color themes map */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2.5">Dashboard Color Theme Accent</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(['default', 'forest', 'purple', 'sunset', 'pink', 'monochrome'] as ThemeAccent[]).map((thm) => (
                      <button
                        key={thm}
                        onClick={() => setAccentTheme(thm)}
                        className={`p-2.5 rounded-xl border text-2xs uppercase transition text-center font-extrabold shrink-0 ${
                          accentTheme === thm
                            ? 'border-indigo-600 bg-indigo-50/20 dark:text-indigo-400 text-indigo-600 font-extrabold'
                            : 'border-slate-100 dark:border-slate-850 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        {thm}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Dashboard layouts choice preset */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">
                    🎯 Select Dashboard Layout Preset (Single Tap)
                  </label>
                  <p className="text-[10px] text-slate-405 leading-relaxed font-semibold mb-3">
                    Instantly restructure your home focus screen. Simple modes are optimized for single hand mobile use!
                  </p>
                  
                  <div className="space-y-2">
                    {[
                      { 
                        id: 'simple', 
                        title: '🍀 Minimalist Simple', 
                        desc: 'Shows only Today\'s Schedule details, custom Habits Checklist, and Assignments feed. Ideal for fast single-class focus.' 
                      },
                      { 
                        id: 'student', 
                        title: '🎓 Default Student', 
                        desc: 'Adds the dynamic Calendar week strip picker to let you easily swap between days and plan classes.' 
                      },
                      { 
                        id: 'productivity', 
                        title: '🔥 Productivity Master', 
                        desc: 'Embeds dynamic week strips, schedule overview bars, homework reminders, and automated workload hours count analyses!' 
                      },
                      { 
                        id: 'advanced', 
                        title: '⚡ Custom Advanced Widgets list', 
                        desc: 'Enables drag/drop widget list customizers. Allows re-ordering widgets manually.' 
                      }
                    ].map((lay) => {
                      const selected = dashboardLayout === lay.id;
                      return (
                        <button
                          key={lay.id}
                          onClick={() => setDashboardLayout(lay.id as any)}
                          className={`w-full p-3.5 rounded-2xl border text-left transition select-none outline-none cursor-pointer ${
                            selected
                              ? 'border-indigo-500 bg-indigo-50/20 text-slate-800 dark:text-slate-100 ring-1 ring-indigo-500'
                              : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 hover:bg-slate-50 text-slate-500'
                          }`}
                        >
                          <p className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 flex items-center justify-between">
                            <span>{lay.title}</span>
                            {selected && <span className="text-[9px] font-black uppercase text-indigo-500 bg-indigo-100 px-2 py-0.5 rounded">Active layout</span>}
                          </p>
                          <p className="text-[10px] font-semibold leading-normal text-slate-450 dark:text-slate-400 mt-1">
                            {lay.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* If Advanced widgets is active, show the Custom slots */}
                {dashboardLayout === 'advanced' && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-850 space-y-4 animate-fade-in select-none">
                    <h5 className="text-xs font-extrabold uppercase text-indigo-500 tracking-wider">Configure Drag / Drop Widgets Order</h5>
                    <WidgetsCustomizer 
                      widgets={widgets} 
                      onChangeWidgets={setWidgets} 
                      onReset={handleResetWidgets} 
                    />
                  </div>
                )}
              </div>
            )}

            {/* CATEGORY 3: Calendar Prefs */}
            {currSettingsCategory === 'calendar' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
                
                {/* 1. Week start select */}
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Calendar Week Start Day</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Sunday', 'Monday', 'Saturday'].map((day) => (
                      <button
                        key={day}
                        onClick={() => setWeekStartDay(day as any)}
                        className={`p-3 rounded-xl border text-xs font-bold transition uppercase ${
                          weekStartDay === day
                            ? 'bg-indigo-650 bg-indigo-600 border-indigo-600 text-white font-black'
                            : 'bg-slate-50 dark:bg-slate-850 border-transparent text-slate-400'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Format Hour standard */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Time Hours standard Format</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['12h', '24h'].map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setTimeFormat(fmt as any)}
                        className={`p-3 rounded-xl border text-xs font-bold transition uppercase ${
                          timeFormat === fmt
                            ? 'bg-b-indigo bg-indigo-600 border-indigo-600 text-white font-black'
                            : 'bg-slate-50 dark:bg-slate-850 border-transparent text-slate-450'
                        }`}
                      >
                        {fmt === '12h' ? '12-Hour format (e.g. 3:30 PM)' : '24-Hour format (e.g. 15:30)'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CATEGORY 4: Accessibility */}
            {currSettingsCategory === 'accessibility' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
                
                {/* 1. Accessible Font Sizing Adjuster */}
                <div>
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5 flex items-center gap-1 text-slate-800 dark:text-slate-100">
                    🔍 SYSTEM-WIDE ACCESSIBLE TEXT SCALE SIZE
                  </label>
                  <p className="text-[10px] text-slate-405 leading-relaxed font-semibold mb-3">
                    Increasing text scale dynamically adjusts font size ratios across Dashboard grids, schedules lists, calendar days and configuration inputs cleanly.
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: 'small', label: 'Compact Small (85%)' },
                      { val: 'medium', label: 'Default Medium (100%)' },
                      { val: 'large', label: 'Large Accessibility (120%)' }
                    ].map((sz) => {
                      const active = fontSize === sz.val;
                      return (
                        <button
                          key={sz.val}
                          onClick={() => setFontSize(sz.val as any)}
                          className={`p-3.5 rounded-xl border text-xs font-black text-center transition ${
                            active
                              ? 'bg-amber-500 border-amber-500 text-white font-black scale-102 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border-transparent text-slate-500'
                          }`}
                        >
                          {sz.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Interactive accessibility toggles */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">
                    System Accessibility Overrides
                  </label>

                  {/* High Contrast */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="pr-4">
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100">High Contrast Canvas Color Mapping</p>
                      <p className="text-[10px] text-slate-450 mt-0.5 leading-normal">Forces maximum pitch-black dark backdrops and clean white paper interfaces.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHighContrastMode(prev => !prev)}
                      className={`h-6 w-11 rounded-full relative transition-all duration-300 shrink-0 ${
                        highContrastMode ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.75 transition-all duration-300 ${highContrastMode ? 'right-0.75' : 'left-0.75'}`} />
                    </button>
                  </div>

                  {/* Reduced Motion */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="pr-4">
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100">Deactivate Animations (Reduced Motion)</p>
                      <p className="text-[10px] text-slate-450 mt-0.5 leading-normal">Disables layout fades, sliders, and interactive visual transitions to prevent motion-induced screen fatigue.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReducedMotion(prev => !prev)}
                      className={`h-6 w-11 rounded-full relative transition-all duration-300 shrink-0 ${
                        reducedMotion ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.75 transition-all duration-300 ${reducedMotion ? 'right-0.75' : 'left-0.75'}`} />
                    </button>
                  </div>

                  {/* Larger Buttons scale */}
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="pr-4">
                      <p className="text-xs font-black text-slate-800 dark:text-slate-100">Larger Hit Targets (Hand Friendly Buttons)</p>
                      <p className="text-[10px] text-slate-450 mt-0.5 leading-normal">Expands interactive click/touch triggers up to 44px+ guidelines. Ideal for mobile class transitions!</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLargerButtons(prev => !prev)}
                      className={`h-6 w-11 rounded-full relative transition-all duration-300 shrink-0 ${
                        largerButtons ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <div className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.75 transition-all duration-300 ${largerButtons ? 'right-0.75' : 'left-0.75'}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* CATEGORY 5: Notifications */}
            {currSettingsCategory === 'notifications' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4 animate-fade-in text-slate-800 dark:text-slate-100">
                <p className="text-xs text-slate-400 font-bold mb-3">Simulated user alert sound queues and routine streak remind notifications:</p>
                
                {[
                  { title: '📅 High-Priority Class Reminders', desc: 'Alerts 10 minutes before your next core study block or class.' },
                  { title: '✅ Habits Daily Loop Pings', desc: 'Pings you at 16:00 to complete pending daily self-care rituals.' },
                  { title: '🔒 Local Sync backup notification', desc: 'Reminder popup to backup local browser database once per week.' }
                ].map((notif, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850/40 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs font-black text-slate-805 dark:text-slate-100">{notif.title}</p>
                      <p className="text-[10px] text-slate-450 font-semibold leading-normal mt-0.5">{notif.desc}</p>
                    </div>
                    <div className="h-5 w-10 bg-indigo-600 rounded-full cursor-not-allowed opacity-50 relative shrink-0">
                      <div className="h-4.5 w-4.5 bg-white rounded-full absolute top-0.25 right-0.25" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CATEGORY 6: Privacy & Data Backup export */}
            {currSettingsCategory === 'privacy' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4 animate-fade-in text-slate-800 dark:text-slate-100">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 dark:text-slate-100">Export Local Calendar Schedules database</h4>
                  <p className="text-[10px] text-slate-450 mt-1 mb-3 font-semibold leading-normal">
                    Download all your commitments, routines, and study blocks as a structured, human-readable JSON backup document.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
                        profile, habits, commitments, dailySchedules, assignments
                      }, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `studentflow-backup-${selectedDate}.json`);
                      downloadAnchor.click();
                      rewardXpPoints(100, 'Database backup file exported!');
                    }}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition shadow-xs"
                  >
                    💾 Export Schedules JSON Document
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-black uppercase text-red-500">Danger Zone: Factory Database Clean Wipe</h4>
                  <p className="text-[10px] text-slate-450 mt-1 mb-3 font-semibold leading-normal">
                    Irreversibly wipe out all custom schedules, recorded journals, homework and logged XP metrics. This resets the platform completely.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Verify: are you sure you want to completely erase your student schedules and reset StudentFlow database?')) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 rounded-xl text-xs font-black transition"
                  >
                    🗑️ Factory Wipe Local Private Database
                  </button>
                </div>
              </div>
            )}

            {/* CATEGORY 7: HELP FAQ GUIDE */}
            {currSettingsCategory === 'help' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-6 animate-fade-in text-slate-800 dark:text-slate-100 font-sans">
                
                {/* 1. Welcome Tutorials controls */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-indigo-500 tracking-wider">🎓 Introductory Hand-Holding Guides</h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-300 font-semibold leading-relaxed">
                    StudentFlow provides two helper walkthroughs to make sure you start with absolute confidence. Replay them anytime.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
                      <div>
                        <h5 className="text-xs font-black text-slate-805 dark:text-white">5-Screen Welcome Setup</h5>
                        <p className="text-[10px] text-slate-400 dark:text-slate-350 font-bold mt-1 mb-3 leading-normal">
                          Configures your wakeup hour, core school lectures, and preferred student routine presets from scratch.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm("Restart first-time student onboarding flow? This allows you to configure your timezone school hours and presets again.")) {
                            localStorage.removeItem('fs_onboarding_completed');
                            setOnboardingCompleted(false);
                          }
                        }}
                        className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-2xs uppercase tracking-wide transition shadow-sm"
                      >
                        👋 Replay Onboarding Setup
                      </button>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
                      <div>
                        <h5 className="text-xs font-black text-slate-805 dark:text-white">5-Step Visual Walkthrough</h5>
                        <p className="text-[10px] text-slate-400 dark:text-slate-350 font-bold mt-1 mb-3 leading-normal">
                          Highlights our main layout components: Dashboard, Weekly Calendars, Habits check-offs, and custom widgets.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTourStep(0);
                          setShowGuidedTour(true);
                          setActiveTab('dashboard');
                        }}
                        className="w-full text-center py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 font-black rounded-xl text-2xs uppercase tracking-wide transition"
                      >
                        🚀 Restart Interactive Tour
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Quick Tips */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-500 tracking-wider">💡 Academic Productivity Quick Tips</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-300 font-semibold leading-relaxed mb-2.5">
                    Click each tip container to expand expert advice on improving your daily score and study consistency.
                  </p>

                  <div className="space-y-3 select-none">
                    <details className="group border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 p-3.5 transition-all outline-none">
                      <summary className="flex justify-between items-center cursor-pointer font-black text-xs text-slate-750 dark:text-white list-none">
                        <span className="flex items-center gap-2">🔥 How streaks protect your daily score</span>
                        <span className="text-indigo-500 group-open:rotate-180 transition-transform duration-200 text-xs">▼</span>
                      </summary>
                      <p className="text-[11px] text-slate-450 dark:text-slate-300 mt-2 leading-relaxed font-semibold">
                        Sustaining a daily habit log streak keeps your level ranks high! Marking at least one routine checklist item complete increments your current profile streak value. If an entire day passes with no checklist progress, your streak freezes, but you can instantly recover it by filling next-day study blocks.
                      </p>
                    </details>

                    <details className="group border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 p-3.5 transition-all outline-none">
                      <summary className="flex justify-between items-center cursor-pointer font-black text-xs text-slate-750 dark:text-white list-none">
                        <span className="flex items-center gap-2">⏱️ Pomodoro study session multipliers</span>
                        <span className="text-indigo-500 group-open:rotate-180 transition-transform duration-200 text-xs">▼</span>
                      </summary>
                      <p className="text-[11px] text-slate-450 dark:text-slate-300 mt-2 leading-relaxed font-semibold">
                        Ready to level up to an A-grade student? Whenever you initiate a 25-minute study sprint in the Pomodoro widget and check off chapters read or assignments solved, StudentFlow awards +150 XP. Completing high-difficulty habits adds another +120 XP directly into your rank gauges.
                      </p>
                    </details>

                    <details className="group border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 p-3.5 transition-all outline-none">
                      <summary className="flex justify-between items-center cursor-pointer font-black text-xs text-slate-755 dark:text-white list-none">
                        <span className="flex items-center gap-2">📅 Let Auto-Plan map free-time gaps</span>
                        <span className="text-indigo-500 group-open:rotate-180 transition-transform duration-200 text-xs">▼</span>
                      </summary>
                      <p className="text-[11px] text-slate-450 dark:text-slate-300 mt-2 leading-relaxed font-semibold">
                        Don't let blank slots overwhelm your calendar view! Navigate to the Calendar Hub "Day" timetable, and click the Free-Time Gap Spotter. Our algorithm searches for gaps from 8:00 AM to 9:00 PM and offers a one-click button to automatically program routine reading or textbook review blocks for you.
                      </p>
                    </details>
                  </div>
                </div>

                {/* 3. Learn App Features */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-black uppercase text-indigo-500 tracking-wider">✨ Learn Core App Features</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-center">
                    <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 rounded-2xl">
                      <span className="text-lg block">🛡️</span>
                      <h6 className="text-[11px] font-black uppercase text-indigo-500 mt-1">Gamified Leveling</h6>
                      <p className="text-[10px] text-slate-400 dark:text-slate-350 font-bold leading-relaxed mt-1">
                        Earn levels by checking assignments, tracking athletic classes, and completing Pomodoros. Level up your student character.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 rounded-2xl">
                      <span className="text-lg block">🔍</span>
                      <h6 className="text-[11px] font-black uppercase text-indigo-500 mt-1">Syllabus Counts</h6>
                      <p className="text-[10px] text-slate-400 dark:text-slate-350 font-bold leading-relaxed mt-1">
                        Input course exams with absolute weights and see precise countdown tags directly in your customized bento slots.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-850 rounded-2xl">
                      <span className="text-lg block">🌟</span>
                      <h6 className="text-[11px] font-black uppercase text-indigo-500 mt-1">Text-Size Scales</h6>
                      <p className="text-[10px] text-slate-400 dark:text-slate-350 font-bold leading-relaxed mt-1">
                        Switch between Compact layout (Small), standard (Medium), and high contrast readable accessibility settings (Large).
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4. Frequently Asked Questions FAQs */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-500 tracking-wider">🔒 Simple Privacy & Storage FAQ</h4>
                  <div className="space-y-4">
                    <div>
                      <p className="text-2xs font-black uppercase tracking-wide text-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 px-2 py-0.5 rounded inline-block">Data Policy</p>
                      <p className="text-xs font-bold leading-normal text-slate-800 dark:text-slate-200 mt-1 font-sans">
                        Does StudentFlow store user analytics online? Out of respect for extreme privacy, all calendar slots and checklists remain locked entirely in your device's browser local key storage. No account is required.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Floating user quick additions menu panels */}
      <QuickAddFloating 
        onAddHabit={handleQuickAddHabit}
        onAddEvent={handleQuickAddEvent}
        onAddStudySession={handleQuickAddStudy}
        onAddAssignment={handleQuickAddAssignment}
      />

    </div>
  );
}
