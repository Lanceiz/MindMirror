
export enum Mood {
  HAPPY = 'Happy',
  SAD = 'Sad',
  ANXIOUS = 'Anxious',
  ANGRY = 'Angry',
  CALM = 'Calm',
  CONFUSED = 'Confused',
  TIRED = 'Tired'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  mood?: Mood;
}

export interface UserStats {
  streak: number;
  meditationStreak: number;
  lastCheckIn: number;
  lastMeditation: number;
  totalReflections: number;
  points: number;
  level: number;
  userName?: string;
  age?: string;
  gender?: string;
  country?: string;
  hasCompletedOnboarding: boolean;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface GroundingLink {
  uri: string;
  title: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  mood?: Mood;
}

export type AppTab = 'chat' | 'voice' | 'journals' | 'journey' | 'safespace' | 'meditation' | 'support' | 'settings';
