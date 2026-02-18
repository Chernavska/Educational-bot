import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { OCRResult, Language } from '@/types';

// Tesseract.js доступен глобально через CDN
declare const Tesseract: any;

export function useOCR() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  // Предобработка изображения для улучшения OCR
  const preprocessImage = useCallback((imageUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        // Создаём canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          resolve(imageUrl); // Fallback
          return;
        }

        // Устанавливаем размеры
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Рисуем оригинальное изображение
        ctx.drawImage(img, 0, 0);
        
        // Получаем данные пикселей
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Применяем улучшения
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Конвертируем в оттенки серого
          let gray = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // Увеличиваем контраст
          const contrast = 1.5;
          gray = ((gray - 128) * contrast) + 128;
          
          // Применяем пороговую обработку (threshold)
          const threshold = 128;
          gray = gray > threshold ? 255 : 0;
          
          // Записываем обратно
          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
        }
        
        // Применяем обработанные данные
        ctx.putImageData(imageData, 0, 0);
        
        // Возвращаем обработанное изображение
        resolve(canvas.toDataURL('image/png'));
      };
      
      img.onerror = () => {
        resolve(imageUrl); // Fallback на оригинал
      };
      
      img.src = imageUrl;
    });
  }, []);

  const recognizeText = useCallback(async (imageUrl: string, language: Language = 'rus'): Promise<OCRResult> => {
    setIsProcessing(true);
    setProgress(0);

    try {
      // Предобрабатываем изображение
      toast.info('Улучшаем качество изображения...');
      const processedImage = await preprocessImage(imageUrl);
      
      // Настройки Tesseract для лучшего распознавания
      const result = await Tesseract.recognize(
        processedImage,
        language,
        {
          logger: (m: { status: string; progress: number }) => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
            }
          },
          // Улучшенные параметры
          tessedit_char_whitelist: '',
          preserve_interword_spaces: '1',
          tessedit_pageseg_mode: '6',
        }
      );

      // Постобработка текста
      let cleanedText = result.data.text
        // Убираем лишние пробелы
        .replace(/\s+/g, ' ')
        // Убираем одиночные символы (шум)
        .replace(/\b[a-zA-Zа-яА-Я]\b/g, '')
        // Убираем пустые строки
        .replace(/\n\s*\n/g, '\n')
        // Убираем пробелы в начале и конце
        .trim();

      return {
        text: cleanedText,
        confidence: result.data.confidence,
      };
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Не удалось распознать текст. Попробуйте другое изображение.');
    } finally {
      setIsProcessing(false);
    }
  }, [preprocessImage]);

  return { recognizeText, isProcessing, progress };
}
