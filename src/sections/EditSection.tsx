import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Edit3, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface EditSectionProps {
  text: string;
  confidence: number;
  onConfirm: (editedText: string) => void;
  onRetry: () => void;
}

export function EditSection({ text, confidence, onConfirm, onRetry }: EditSectionProps) {
  const [editedText, setEditedText] = useState(text);

  const handleConfirm = () => {
    onConfirm(editedText.trim());
  };

  // Определяем качество распознавания
  const getQualityInfo = () => {
    if (confidence >= 80) {
      return {
        level: 'good',
        message: 'Текст распознан хорошо',
        icon: <CheckCircle className="w-5 h-5 text-green-600" />,
        color: 'bg-green-50 border-green-200 text-green-800',
      };
    } else if (confidence >= 50) {
      return {
        level: 'medium',
        message: 'Качество распознавания среднее — проверьте текст',
        icon: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
        color: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      };
    } else {
      return {
        level: 'poor',
        message: 'Качество распознавания низкое — текст требует правки',
        icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
        color: 'bg-red-50 border-red-200 text-red-800',
      };
    }
  };

  const quality = getQualityInfo();

  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          ✏️ Проверьте распознанный текст
        </h2>
        <p className="text-gray-600">
          При необходимости исправьте ошибки перед озвучиванием
        </p>
      </div>

      {/* Индикатор качества */}
      <Alert className={`mb-6 ${quality.color}`}>
        <div className="flex items-center gap-2">
          {quality.icon}
          <AlertDescription className="font-medium">
            {quality.message} (уверенность: {Math.round(confidence)}%)
          </AlertDescription>
        </div>
      </Alert>

      {/* Поле редактирования */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <Edit3 className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-700">Редактируйте текст:</span>
          </div>
          
          <Textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="min-h-[300px] font-mono text-sm leading-relaxed"
            placeholder="Здесь будет распознанный текст..."
          />
          
          <p className="text-xs text-gray-500 mt-2">
            💡 Совет: разбейте текст на абзацы для удобства чтения
          </p>
        </CardContent>
      </Card>

      {/* Кнопки действий */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={handleConfirm}
          size="lg"
          className="flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          Продолжить с этим текстом
        </Button>
        
        <Button
          onClick={onRetry}
          size="lg"
          variant="outline"
          className="flex items-center gap-2"
        >
          <Edit3 className="w-5 h-5" />
          Загрузить другое фото
        </Button>
      </div>

      {/* Советы */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">💡 Как улучшить распознавание:</h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Используйте хорошее освещение при фотографировании</li>
          <li>Держите камеру параллельно странице</li>
          <li>Избегайте теней и бликов</li>
          <li>Убедитесь, что текст в фокусе</li>
          <li>Используйте высокое разрешение камеры</li>
        </ul>
      </div>
    </div>
  );
}
