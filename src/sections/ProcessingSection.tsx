import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

interface ProcessingSectionProps {
  progress: number;
  stage: 'ocr' | 'generating';
}

export function ProcessingSection({ progress, stage }: ProcessingSectionProps) {
  const messages = {
    ocr: {
      title: 'Распознаём текст...',
      description: 'Анализируем изображение и извлекаем текст',
    },
    generating: {
      title: 'Готовим вопросы...',
      description: 'Создаём вопросы для проверки понимания',
    },
  };

  const currentMessage = messages[stage];

  return (
    <div className="w-full max-w-xl mx-auto p-6 text-center">
      <div className="flex items-center justify-center w-24 h-24 bg-blue-100 rounded-full mb-6 mx-auto">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        {currentMessage.title}
      </h2>
      <p className="text-gray-600 mb-8">
        {currentMessage.description}
      </p>

      <div className="w-full max-w-md mx-auto">
        <Progress value={progress} className="h-3" />
        <p className="text-sm text-gray-500 mt-2">{progress}%</p>
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Совет:</strong> Для лучшего распознавания используйте чёткие фото с хорошим освещением
        </p>
      </div>
    </div>
  );
}
