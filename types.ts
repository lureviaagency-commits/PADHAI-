export enum AppScreen {
  LOADING = 'LOADING',
  INTRO = 'INTRO',
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  QUESTIONNAIRE = 'QUESTIONNAIRE',
  HOME = 'HOME',
  TOPIC = 'TOPIC',
  ANIMATION = 'ANIMATION',
  CHAT = 'CHAT',
  NOTES = 'NOTES',
  LIBRARY = 'LIBRARY',
  SETTINGS = 'SETTINGS',
}

export type Language = 'English' | 'Hindi' | 'Telugu' | 'Tamil' | 'Malayalam' | 'Kannada' | 'Marathi';
export type VoiceTone = 'Friendly' | 'Calm' | 'Energetic' | 'Strict';

export interface User {
  username: string;
  email: string;
  grade: string;
  subjects: string[];
  learningStyle: 'visual' | 'auditory' | 'text';
  language: Language;
  voiceTone: VoiceTone;
  examGoal?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  subject: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  attachments?: string[];
}
