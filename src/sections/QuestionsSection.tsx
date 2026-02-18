import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Mic, MicOff, Volume2, ArrowRight } from 'lucide-react';
import type { Question } from '@/types';

interface QuestionsSectionProps {
  questions: Question[];
  currentIndex: number;
  isListening: boolean;
  transcript: string;
  onStartListening: () => void;
  onStopListening: () => void;
  onSubmitAnswer: (answer: string) => void;
  onSpeakQuestion: (text: string) => void;
}

export function QuestionsSection({
  questions,
  currentIndex,
  isListening,
  transcript,
  onStartListening,
  onStopListening,
  onSubmitAnswer,
  onSpeakQuestion,
}: QuestionsSectionProps) {
  const [manualAnswer, setManualAnswer] = useState('');

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;

  useEffect(() => {
    if (transcript && !isListening) {
      setManualAnswer(transcript);
    }
  }, [transcript, isListening]);

  const handleToggleListening = () => {
    if (isListening) {
      onStopListening();
    } else {
      onStartListening();
    }
  };

  const handleSubmit = () => {
    const answer = manualAnswer.trim();
    if (answer) {
      onSubmitAnswer(answer);
      setManualAnswer('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Прогресс */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Вопрос {currentIndex + 1} из {questions.length}</span>
          <span>{Math.round(progress)}% завершено</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Вопрос */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <p className="text-lg text-gray-900 leading-relaxed">
                {currentQuestion?.question}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSpeakQuestion(currentQuestion?.question)}
              className="flex-shrink-0"
            >
              <Volume2 className="w-5 h-5 text-blue-600" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Ответ */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Ваш ответ:
          </h3>

          {/* Кнопка микрофона */}
          <div className="flex justify-center mb-4">
            <button
              onClick={handleToggleListening}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isListening ? (
                <MicOff className="w-8 h-8 text-white" />
              ) : (
                <Mic className="w-8 h-8 text-white" />
              )}
              
              {/* Анимация при записи */}
              {isListening && (
                <>
                  <span className="absolute w-full h-full rounded-full bg-red-400 animate-ping opacity-75" />
                  <span className="absolute -inset-4 rounded-full border-2 border-red-300 animate-pulse" />
                </>
              )}
            </button>
          </div>

          <p className="text-center text-sm text-gray-600 mb-4">
            {isListening 
              ? '🎤 Слушаю... говорите чётко' 
              : 'Нажмите на микрофон и отвечайте голосом'}
          </p>

          {/* Текстовое поле для ответа */}
          <textarea
            value={manualAnswer}
            onChange={(e) => setManualAnswer(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ваш ответ появится здесь..."
            className="w-full min-h-[100px] p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          {/* Кнопка отправки */}
          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!manualAnswer.trim()}
              className="flex items-center gap-2"
            >
              Ответить
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Подсказка */}
      <div className="text-center text-sm text-gray-500">
        <p>
          💡 Вы можете отвечать голосом или напечатать ответ вручную
        </p>
      </div>
    </div>
  );
}
