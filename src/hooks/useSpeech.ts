import { useState, useCallback, useRef } from 'react';
import type { Language } from '@/types';

// Типы для Web Speech API
interface SpeechRecognitionType extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: ((this: SpeechRecognitionType, ev: Event) => any) | null;
  onresult: ((this: SpeechRecognitionType, ev: SpeechRecognitionEventType) => any) | null;
  onerror: ((this: SpeechRecognitionType, ev: SpeechRecognitionErrorEventType) => any) | null;
  onend: ((this: SpeechRecognitionType, ev: Event) => any) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEventType extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEventType extends Event {
  readonly error: string;
  readonly message: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionType;
    webkitSpeechRecognition: new () => SpeechRecognitionType;
  }
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);

  // Озвучивание текста (TTS)
  const speak = useCallback((text: string, language: Language = 'rus', onEnd?: () => void): void => {
    if (!window.speechSynthesis) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Останавливаем предыдущее озвучивание
    window.speechSynthesis.cancel();

    const langCodes: Record<Language, string> = {
      rus: 'ru-RU',
      pol: 'pl-PL',
      eng: 'en-US',
    };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCodes[language];
    utterance.rate = 0.9; // Немного медленнее для лучшего понимания
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  // Остановка озвучивания
  const stopSpeaking = useCallback((): void => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  // Распознавание речи (STT)
  const startListening = useCallback((language: Language = 'rus', onResult: (text: string) => void): void => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Распознавание голоса не поддерживается в вашем браузере. Используйте Chrome.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    const langCodes: Record<Language, string> = {
      rus: 'ru-RU',
      pol: 'pl-PL',
      eng: 'en-US',
    };

    recognition.lang = langCodes[language];
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
    };

    recognition.onresult = (event: SpeechRecognitionEventType) => {
      const result = event.results[0][0].transcript;
      setTranscript(result);
      onResult(result);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventType) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, []);

  // Остановка прослушивания
  const stopListening = useCallback((): void => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return {
    isSpeaking,
    isListening,
    transcript,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  };
}
