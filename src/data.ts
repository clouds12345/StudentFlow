/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Habit, Commitment, Badge, Challenge, Exam, GpaGoal, StudySession, JournalEntry } from './types';

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'h1',
    name: 'Morning Hydration & Stretch',
    category: 'Health',
    frequency: 'Daily',
    duration: 10,
    priority: 'Medium',
    createdAt: '2026-05-15T08:00:00Z',
    history: {
      '2026-05-26': true,
      '2026-05-27': true,
      '2026-05-28': true,
      '2026-05-29': true,
      '2026-05-30': true,
      '2026-05-31': true,
      '2026-06-01': true,
      '2026-06-02': true,
    },
    streak: 8,
    bestStreak: 12,
    preferredTimeOfDay: 'morning',
    difficulty: 'Easy',
    emoji: '🧘',
    color: 'indigo'
  },
  {
    id: 'h2',
    name: 'Algebra 2 Homework Review',
    category: 'School',
    frequency: 'Weekdays',
    duration: 45,
    priority: 'High',
    createdAt: '2026-05-15T08:00:00Z',
    history: {
      '2026-05-26': true,
      '2026-05-27': true,
      '2026-05-28': false,
      '2026-05-29': true,
      '2026-06-01': true,
      '2026-06-02': true,
    },
    streak: 2,
    bestStreak: 10,
    preferredTimeOfDay: 'afternoon',
    difficulty: 'Medium',
    emoji: '📝',
    color: 'emerald'
  },
  {
    id: 'h3',
    name: 'Cardio Work (Jogging)',
    category: 'Fitness',
    frequency: 'Custom',
    duration: 30,
    priority: 'Medium',
    createdAt: '2026-05-18T08:00:00Z',
    history: {
      '2026-05-26': true,
      '2026-05-28': true,
      '2026-05-30': true,
      '2026-06-01': false,
      '2026-06-02': true,
    },
    streak: 1,
    bestStreak: 4,
    preferredTimeOfDay: 'afternoon',
    difficulty: 'Medium',
    emoji: '🏃',
    color: 'orange'
  },
  {
    id: 'h4',
    name: 'Read Non-Fiction Books',
    category: 'Reading',
    frequency: 'Daily',
    duration: 20,
    priority: 'Low',
    createdAt: '2026-05-20T08:00:00Z',
    history: {
      '2026-05-26': false,
      '2026-05-27': true,
      '2026-05-28': true,
      '2026-05-29': true,
      '2026-05-30': true,
      '2026-05-31': true,
      '2026-06-01': true,
      '2026-06-02': true,
    },
    streak: 7,
    bestStreak: 7,
    preferredTimeOfDay: 'evening',
    difficulty: 'Easy',
    emoji: '📚',
    color: 'indigo'
  },
  {
    id: 'h5',
    name: 'Python Sketch Programming',
    category: 'Creative',
    frequency: 'Weekly',
    duration: 40,
    priority: 'Medium',
    createdAt: '2026-05-22T08:00:00Z',
    history: {
      '2026-05-24': true,
      '2026-05-31': true,
      '2026-06-02': false,
    },
    streak: 0,
    bestStreak: 2,
    preferredTimeOfDay: 'evening',
    difficulty: 'Medium',
    emoji: '🎨',
    color: 'pink'
  }
];

export const INITIAL_COMMITMENTS: Commitment[] = [
  {
    id: 'c1',
    name: 'Morning High School Block',
    type: 'school',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '08:00',
    endTime: '14:30',
  },
  {
    id: 'c2',
    name: 'Varsity Soccer Practice',
    type: 'sports',
    days: ['Monday', 'Wednesday', 'Friday'],
    startTime: '15:00',
    endTime: '17:00',
  },
  {
    id: 'c3',
    name: 'Debate Club Mock Trials',
    type: 'club',
    days: ['Tuesday'],
    startTime: '15:30',
    endTime: '16:30',
  },
  {
    id: 'c4',
    name: 'Part-time Tutoring Shift',
    type: 'work',
    days: ['Thursday'],
    startTime: '16:00',
    endTime: '19:00',
  }
];

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'b1',
    title: 'First Step',
    description: 'Complete your first habit in FlowState',
    icon: 'CheckCircle',
    unlockedAt: '2026-05-26T09:00:00Z',
    milestone: 'First complete'
  },
  {
    id: 'b2',
    title: 'Consistent Week',
    description: 'Maintain a 7-day habit completion streak',
    icon: 'Flame',
    unlockedAt: '2026-06-01T21:00:00Z',
    milestone: '7-day streak'
  },
  {
    id: 'b3',
    title: 'Deep Researcher',
    description: 'Log 150 study tracker minutes total',
    icon: 'BookOpen',
    unlockedAt: '2026-05-29T16:00:00Z',
    milestone: '150 study mins'
  },
  {
    id: 'b4',
    title: 'Balanced Scholar',
    description: 'Complete habits across 4 distinct categories',
    icon: 'Compass',
    unlockedAt: '2026-05-29T18:00:00Z',
    milestone: '4 categories'
  },
  {
    id: 'b5',
    title: 'Zen Master',
    description: 'Reflect in the mental journal for 5 consecutive days',
    icon: 'Smile',
    unlockedAt: null,
    milestone: '5 journal entries'
  },
  {
    id: 'b6',
    title: 'Productivity Titan',
    description: 'Reach a Daily Productivity level of 95+',
    icon: 'Sparkles',
    unlockedAt: null,
    milestone: '95+ productivity'
  }
];

export const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'ch1',
    title: 'Midterm Grind',
    description: 'Log 120 total study session minutes this week',
    targetValue: 120,
    currentValue: 90,
    isCompleted: false,
    rewardXp: 300,
  },
  {
    id: 'ch2',
    title: 'Wellness Clean Slate',
    description: 'Complete Morning stretch habit 5 weekdays in a row',
    targetValue: 5,
    currentValue: 5,
    isCompleted: true,
    rewardXp: 400,
  },
  {
    id: 'ch3',
    title: 'Self Reflection Routine',
    description: 'Write 3 daily mood reflection journal entries',
    targetValue: 3,
    currentValue: 2,
    isCompleted: false,
    rewardXp: 200,
  }
];

export const INITIAL_STUDY_SESSIONS: StudySession[] = [
  {
    id: 's1',
    category: 'Algebra 2',
    date: '2026-05-28',
    duration: 45,
    notes: 'Practiced rational equations and fractions.',
    focusRating: 4,
  },
  {
    id: 's2',
    category: 'Chemistry AP',
    date: '2026-05-30',
    duration: 30,
    notes: 'Reviewed standard chemical equilibrium and stoichiometry.',
    focusRating: 5,
  },
  {
    id: 's3',
    category: 'Spanish Grammar',
    date: '2026-06-01',
    duration: 15,
    notes: 'Practiced subjunctive conjugation models.',
    focusRating: 3,
  }
];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'j1',
    date: '2026-05-30',
    mood: 'good',
    entry: 'Got high homework grades today. Felt energized but sports was tire-inducing.',
    productivityScore: 85,
  },
  {
    id: 'j2',
    date: '2026-05-31',
    mood: 'neutral',
    entry: 'Relaxing weekend. Completed morning habits but overall relaxed a bit too much.',
    productivityScore: 70,
  },
  {
    id: 'j3',
    date: '2026-06-01',
    mood: 'stressed',
    entry: 'CHEM AP quiz is coming up. Felt overloaded by the soccer matches and school classes.',
    productivityScore: 75,
  },
  {
    id: 'j4',
    date: '2026-06-02',
    mood: 'excellent',
    entry: 'Did great on the chemistry review, morning routine is feeling solid!',
    productivityScore: 90,
  }
];

export const INITIAL_EXAMS: Exam[] = [
  {
    id: 'e1',
    subject: 'Chemistry AP',
    title: 'Kinetic Equilibrium Unit Test',
    date: '2026-06-10',
    daysRemaining: 8,
    targetGrade: 92,
  },
  {
    id: 'e2',
    subject: 'English Honors',
    title: 'Literary Thesis Essay Draft',
    date: '2026-06-14',
    daysRemaining: 12,
    targetGrade: 95,
  }
];

export const INITIAL_GPA_GOAL: GpaGoal = {
  currentGpa: 3.72,
  targetGpa: 3.85,
  notes: 'Focus on raising Chemistry test grades and scoring solid on English essays.',
};
