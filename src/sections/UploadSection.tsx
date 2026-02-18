import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, FileImage, Globe } from 'lucide-react';
import { languageConfig } from '@/types';
import type { Language } from '@/types';

interface UploadSectionProps {
  onImageUpload: (imageUrl: string, language: Language) => void;
}

export function UploadSection({ onImageUpload }: UploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('rus');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPreview(result);
        onImageUpload(result, selectedLanguage);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload, selectedLanguage]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  const handleButtonClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          📚 Учебный Голосовой Бот
        </h1>
        <p className="text-gray-600 text-lg">
          Загрузите фото страницы учебника, и я помогу вам выучить материал
        </p>
      </div>

      {/* Выбор языка */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-700">Выберите язык текста:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(languageConfig) as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`px-4 py-2 rounded-lg border-2 transition-all ${
                  selectedLanguage === lang
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-blue-300 text-gray-700'
                }`}
              >
                {languageConfig[lang].label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className={`border-2 border-dashed transition-all duration-200 ${
        dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
      }`}>
        <CardContent className="p-8">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center"
          >
            {preview ? (
              <div className="w-full">
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-64 mx-auto rounded-lg shadow-md mb-4"
                />
                <p className="text-sm text-gray-500 text-center">
                  Обрабатываем изображение...
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                  <Upload className="w-10 h-10 text-blue-600" />
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Перетащите фото сюда
                </h3>
                <p className="text-gray-500 mb-6">
                  или нажмите кнопку ниже для выбора файла
                </p>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />

                <div className="flex gap-3">
                  <Button
                    onClick={handleButtonClick}
                    variant="default"
                    className="flex items-center gap-2"
                  >
                    <FileImage className="w-4 h-4" />
                    Выбрать файл
                  </Button>
                </div>

                <p className="text-xs text-gray-400 mt-4">
                  Поддерживаются форматы: JPG, PNG, GIF
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 grid grid-cols-3 gap-4 text-center">
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <span className="text-2xl">📷</span>
          <p className="text-sm text-gray-600 mt-2">1. Загрузите фото</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <span className="text-2xl">🎧</span>
          <p className="text-sm text-gray-600 mt-2">2. Слушайте текст</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <span className="text-2xl">🎤</span>
          <p className="text-sm text-gray-600 mt-2">3. Отвечайте на вопросы</p>
        </div>
      </div>
    </div>
  );
}
