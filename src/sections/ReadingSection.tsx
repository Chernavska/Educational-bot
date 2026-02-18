import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Pause, Volume2, SkipForward, BookOpen } from 'lucide-react';

interface ReadingSectionProps {
  text: string;
  isSpeaking: boolean;
  onSpeak: () => void;
  onStop: () => void;
  onComplete: () => void;
}

export function ReadingSection({
  text,
  isSpeaking,
  onSpeak,
  onStop,
  onComplete,
}: ReadingSectionProps) {
  const [hasStarted, setHasStarted] = useState(false);

  const handlePlay = () => {
    if (!hasStarted) {
      setHasStarted(true);
    }
    onSpeak();
  };

  const handleStop = () => {
    onStop();
  };

  // Форматируем текст для лучшего чтения (убираем лишние пробелы и переносы)
  const formattedText = text
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          📖 Текст распознан!
        </h2>
        <p className="text-gray-600">
          Прослушайте материал, затем ответьте на вопросы
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-700">Распознанный текст:</span>
          </div>
          
          <ScrollArea className="h-64 w-full rounded-md border p-4">
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
              {formattedText}
            </p>
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          {!isSpeaking ? (
            <Button
              onClick={handlePlay}
              size="lg"
              className="flex items-center gap-2 px-8"
            >
              <Play className="w-5 h-5" />
              {hasStarted ? 'Продолжить' : 'Слушать текст'}
            </Button>
          ) : (
            <Button
              onClick={handleStop}
              size="lg"
              variant="secondary"
              className="flex items-center gap-2 px-8"
            >
              <Pause className="w-5 h-5" />
              Пауза
            </Button>
          )}

          {hasStarted && (
            <Button
              onClick={onComplete}
              size="lg"
              variant="outline"
              className="flex items-center gap-2"
            >
              <SkipForward className="w-5 h-5" />
              Перейти к вопросам
            </Button>
          )}
        </div>

        {isSpeaking && (
          <div className="flex items-center gap-2 text-blue-600">
            <Volume2 className="w-5 h-5 animate-pulse" />
            <span className="text-sm">Идёт озвучивание...</span>
          </div>
        )}

        {!hasStarted && (
          <p className="text-sm text-gray-500 text-center max-w-md">
            Нажмите "Слушать текст", чтобы начать озвучивание. 
            Можно поставить на паузу в любой момент.
          </p>
        )}
      </div>
    </div>
  );
}
