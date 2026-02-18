import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, RotateCcw, Trophy, Target } from 'lucide-react';
import type { Question } from '@/types';

interface ResultsSectionProps {
  questions: Question[];
  onRestart: () => void;
}

export function ResultsSection({ questions, onRestart }: ResultsSectionProps) {
  // Рассчитываем общую оценку
  const totalScore = questions.reduce((sum, q) => sum + (q.score || 0), 0);
  const averageScore = Math.round(totalScore / questions.length);

  // Определяем уровень
  let level = '';
  let levelColor = '';
  let icon = null;

  if (averageScore >= 80) {
    level = 'Отлично!';
    levelColor = 'text-green-600';
    icon = <Trophy className="w-16 h-16 text-green-500" />;
  } else if (averageScore >= 60) {
    level = 'Хорошо';
    levelColor = 'text-blue-600';
    icon = <CheckCircle className="w-16 h-16 text-blue-500" />;
  } else if (averageScore >= 40) {
    level = 'Удовлетворительно';
    levelColor = 'text-yellow-600';
    icon = <Target className="w-16 h-16 text-yellow-500" />;
  } else {
    level = 'Требуется повторение';
    levelColor = 'text-red-600';
    icon = <XCircle className="w-16 h-16 text-red-500" />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Заголовок */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">{icon}</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Результаты
        </h2>
        <p className={`text-2xl font-semibold ${levelColor}`}>
          {level}
        </p>
      </div>

      {/* Общий балл */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Общий балл</p>
            <p className={`text-5xl font-bold ${levelColor}`}>
              {averageScore}%
            </p>
            <Progress value={averageScore} className="h-3 mt-4" />
          </div>
        </CardContent>
      </Card>

      {/* Детализация по вопросам */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Детализация ответов
          </h3>

          <div className="space-y-4">
            {questions.map((q, index) => (
              <div
                key={q.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 mb-1">
                      {index + 1}. {q.question}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Ваш ответ:</span> {q.userAnswer}
                    </p>
                    {q.feedback && (
                      <p className={`text-sm ${
                        (q.score || 0) >= 60 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {q.feedback}
                      </p>
                    )}
                  </div>
                  <div className={`text-lg font-bold ${
                    (q.score || 0) >= 60 ? 'text-green-600' : 
                    (q.score || 0) >= 40 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {q.score}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Кнопка повтора */}
      <div className="text-center">
        <Button
          onClick={onRestart}
          size="lg"
          className="flex items-center gap-2 mx-auto"
        >
          <RotateCcw className="w-5 h-5" />
          Попробовать снова
        </Button>
        <p className="text-sm text-gray-500 mt-3">
          Загрузите новое фото, чтобы продолжить обучение
        </p>
      </div>
    </div>
  );
}
