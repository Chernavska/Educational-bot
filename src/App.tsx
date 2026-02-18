import { useState, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import { UploadSection } from '@/sections/UploadSection';
import { ProcessingSection } from '@/sections/ProcessingSection';
import { EditSection } from '@/sections/EditSection';
import { ReadingSection } from '@/sections/ReadingSection';
import { QuestionsSection } from '@/sections/QuestionsSection';
import { ResultsSection } from '@/sections/ResultsSection';
import { useOCR } from '@/hooks/useOCR';
import { useSpeech } from '@/hooks/useSpeech';
import { useAI } from '@/hooks/useAI';
import type { AppState, Language } from '@/types';
import './App.css';

function App() {
  // Состояние приложения
  const [state, setState] = useState<AppState>({
    step: 'upload',
    image: null,
    text: '',
    questions: [],
    currentQuestionIndex: 0,
    isListening: false,
    isSpeaking: false,
    language: 'rus',
  });
  
  // Дополнительное состояние для confidence
  const [confidence, setConfidence] = useState(0);

  // Хуки
  const { recognizeText, isProcessing: isOCRProcessing, progress: ocrProgress } = useOCR();
  const { generateQuestions, evaluateAnswer, isGenerating } = useAI();
  const {
    isSpeaking,
    isListening,
    transcript,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
  } = useSpeech();

  // Обработка загрузки изображения
  const handleImageUpload = useCallback(async (imageUrl: string, language: Language) => {
    setState(prev => ({ ...prev, image: imageUrl, language, step: 'processing' }));

    try {
      const result = await recognizeText(imageUrl, language);

      if (!result.text.trim()) {
        toast.error('Не удалось распознать текст. Попробуйте другое изображение.');
        setState(prev => ({ ...prev, step: 'upload' }));
        return;
      }

      setConfidence(result.confidence);
      setState(prev => ({
        ...prev,
        text: result.text,
        step: 'edit',
      }));
    } catch (error) {
      toast.error('Ошибка при обработке изображения');
      setState(prev => ({ ...prev, step: 'upload' }));
    }
  }, [recognizeText]);

  // Подтверждение отредактированного текста
  const handleConfirmText = useCallback(async (editedText: string) => {
    if (!editedText.trim()) {
      toast.error('Текст не может быть пустым');
      return;
    }

    setState(prev => ({ ...prev, text: editedText, step: 'processing' }));
    
    try {
      toast.info('Генерируем вопросы...');
      const questions = await generateQuestions(editedText, state.language);
      
      setState(prev => ({
        ...prev,
        questions,
        step: 'reading',
      }));
      toast.success('Готово! Можно начинать обучение');
    } catch (error) {
      toast.error('Ошибка при генерации вопросов');
      setState(prev => ({ ...prev, step: 'edit' }));
    }
  }, [generateQuestions, state.language]);

  // Озвучивание текста
  const handleSpeak = useCallback(() => {
    const textToSpeak = state.text
      .replace(/\n+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    speak(textToSpeak, state.language);
  }, [state.text, state.language, speak]);

  // Остановка озвучивания
  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
  }, [stopSpeaking]);

  // Переход к вопросам
  const handleCompleteReading = useCallback(() => {
    stopSpeaking();
    setState(prev => ({ ...prev, step: 'questions' }));
    toast.info('Отвечайте на вопросы голосом или текстом');
  }, [stopSpeaking]);

  // Начало прослушивания ответа
  const handleStartListening = useCallback(() => {
    startListening(state.language, () => {});
  }, [startListening, state.language]);

  // Отправка ответа
  const handleSubmitAnswer = useCallback(async (answer: string) => {
    const currentQuestion = state.questions[state.currentQuestionIndex];
    
    const evaluation = await evaluateAnswer(answer, currentQuestion.answer, state.language);

    setState(prev => {
      const updatedQuestions = [...prev.questions];
      updatedQuestions[prev.currentQuestionIndex] = {
        ...currentQuestion,
        userAnswer: answer,
        score: evaluation.score,
        feedback: evaluation.feedback,
      };

      const isLastQuestion = prev.currentQuestionIndex >= prev.questions.length - 1;

      if (isLastQuestion) {
        return {
          ...prev,
          questions: updatedQuestions,
          step: 'results',
        };
      } else {
        return {
          ...prev,
          questions: updatedQuestions,
          currentQuestionIndex: prev.currentQuestionIndex + 1,
        };
      }
    });

    if (evaluation.score >= 60) {
      toast.success(`Отлично! ${evaluation.score}%`);
    } else {
      toast.warning(`Попробуйте ещё раз. ${evaluation.score}%`);
    }
  }, [state.questions, state.currentQuestionIndex, evaluateAnswer, state.language]);

  // Озвучивание вопроса
  const handleSpeakQuestion = useCallback((text: string) => {
    speak(text, state.language);
  }, [speak, state.language]);

  // Перезапуск
  const handleRestart = useCallback(() => {
    setState({
      step: 'upload',
      image: null,
      text: '',
      questions: [],
      currentQuestionIndex: 0,
      isListening: false,
      isSpeaking: false,
      language: 'rus',
    });
    setConfidence(0);
  }, []);

  const getProcessingStage = () => {
    if (isOCRProcessing) return 'ocr';
    if (isGenerating) return 'generating';
    return 'ocr';
  };

  const getProcessingProgress = () => {
    if (isOCRProcessing) return ocrProgress;
    if (isGenerating) return 100;
    return 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-center" richColors />
      
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎓</span>
            <h1 className="text-xl font-bold text-gray-900">Учебный Бот</h1>
          </div>
          {state.step !== 'upload' && (
            <button
              onClick={handleRestart}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Начать заново
            </button>
          )}
        </div>
      </header>

      <main className="py-8">
        {state.step === 'upload' && (
          <UploadSection onImageUpload={handleImageUpload} />
        )}

        {state.step === 'processing' && (
          <ProcessingSection 
            progress={getProcessingProgress()} 
            stage={getProcessingStage()} 
          />
        )}

        {state.step === 'edit' && (
          <EditSection
            text={state.text}
            confidence={confidence}
            onConfirm={handleConfirmText}
            onRetry={handleRestart}
          />
        )}

        {state.step === 'reading' && (
          <ReadingSection
            text={state.text}
            isSpeaking={isSpeaking}
            onSpeak={handleSpeak}
            onStop={handleStopSpeaking}
            onComplete={handleCompleteReading}
          />
        )}

        {state.step === 'questions' && state.questions.length > 0 && (
          <QuestionsSection
            questions={state.questions}
            currentIndex={state.currentQuestionIndex}
            isListening={isListening}
            transcript={transcript}
            onStartListening={handleStartListening}
            onStopListening={stopListening}
            onSubmitAnswer={handleSubmitAnswer}
            onSpeakQuestion={handleSpeakQuestion}
          />
        )}

        {state.step === 'results' && (
          <ResultsSection
            questions={state.questions}
            onRestart={handleRestart}
          />
        )}
      </main>

      <footer className="bg-white border-t mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
          Учебный Голосовой Бот — помогаем учиться эффективнее
        </div>
      </footer>
    </div>
  );
}

export default App;
