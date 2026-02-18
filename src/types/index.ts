export type Language = 'rus' | 'pol' | 'eng';

export interface Question {
  id: number;
  question: string;
  answer: string;
  userAnswer?: string;
  score?: number;
  feedback?: string;
}

export interface AppState {
  step: 'upload' | 'processing' | 'edit' | 'reading' | 'questions' | 'results';
  image: string | null;
  text: string;
  questions: Question[];
  currentQuestionIndex: number;
  isListening: boolean;
  isSpeaking: boolean;
  language: Language;
}

export interface OCRResult {
  text: string;
  confidence: number;
}

export const languageConfig: Record<Language, { name: string; ttsCode: string; label: string }> = {
  rus: { name: 'Русский', ttsCode: 'ru-RU', label: '🇷🇺 Русский' },
  pol: { name: 'Polski', ttsCode: 'pl-PL', label: '🇵🇱 Polski' },
  eng: { name: 'English', ttsCode: 'en-US', label: '🇬🇧 English' },
};
