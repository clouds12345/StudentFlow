/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HabitCategory = 'Health' | 'Fitness' | 'School' | 'Reading' | 'Personal Growth' | 'Creative' | 'Custom';
export type HabitFrequency = 'Daily' | 'Weekdays' | 'Weekly' | 'Custom';
export type HabitPriority = 'Low' | 'Medium' | 'High';
export type HabitDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  duration: number; // in minutes
  priority: HabitPriority;
  difficulty: HabitDifficulty;
  emoji: string; // e.g. "📚"
  color: string; // e.g. "indigo", "emerald", "amber"
  createdAt: string; // ISO date string
  history: Record<string, boolean>; // YYYY-MM-DD -> completed (true/false)
  streak: number;
  bestStreak: number;
  preferredTimeOfDay: 'morning' | 'afternoon' | 'evening' | 'any';
}

export type CommitmentType = 'school' | 'homework' | 'sports' | 'club' | 'work' | 'other';

export interface Commitment {
  id: string;
  name: string;
  type: CommitmentType;
  days: string[]; // ['Monday', 'Tuesday', ...]
  startTime: string; // 'HH:MM'
  endTime: string; // 'HH:MM'
}

export interface ScheduledHabit {
  id: string;
  habitId: string;
  habitName: string;
  category: HabitCategory;
  startTime: string; // 'HH:MM'
  endTime: string; // 'HH:MM'
  completed: boolean;
  duration: number;
  emoji?: string;
  color?: string;
}

export interface DailySchedule {
  date: string; // YYYY-MM-DD
  commitments: Commitment[];
  scheduledHabits: ScheduledHabit[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name
  unlockedAt: string | null; // ISO date string or null
  milestone: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  isCompleted: boolean;
  rewardXp: number;
  category?: string;
}

export interface GamificationState {
  xp: number;
  level: number;
  badges: Badge[];
  challenges: Challenge[];
}

export interface StudySession {
  id: string;
  category: string;
  date: string; // YYYY-MM-DD
  duration: number; // in minutes
  notes: string;
  focusRating: number; // 1-5 stars
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'excellent' | 'good' | 'neutral' | 'tired' | 'stressed';
  entry: string;
  productivityScore: number; // 0-100
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'High' | 'Medium' | 'Low';
  estimatedTime: number; // in minutes
  type: 'Assignment' | 'Quiz' | 'Test' | 'Project';
  completed: boolean;
}

export interface Exam {
  id: string;
  subject: string;
  title: string;
  date: string; // YYYY-MM-DD
  daysRemaining: number;
  targetGrade: number;
}

export interface GpaGoal {
  currentGpa: number;
  targetGpa: number;
  notes: string;
}

export interface AIAdvice {
  content: string;
  tips: string[];
  scheduleAlert: string | null;
  timestamp: string;
}

// Custom theme types from User Improvements request
export type ThemeAccent = 'default' | 'forest' | 'purple' | 'sunset' | 'pink' | 'monochrome';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface StudentProfile {
  name: string;
  username: string;
  avatar: string; // Icon or color reference
  gradeLevel: string; // e.g. "Grade 11 (Junior)", "College Sophomore"
  schoolYear: string; // e.g. "2025 - 2026", "2026 - 2027"
}

export interface DashboardWidget {
  id: string;
  title: string;
  visible: boolean;
  size: 'small' | 'medium' | 'large';
  order: number;
}
