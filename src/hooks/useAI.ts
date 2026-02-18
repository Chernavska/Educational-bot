import { useState, useCallback } from 'react';
import type { Question, Language } from '@/types';

const feedbackMessages: Record<Language, { high: string; good: string; medium: string; low: string }> = {
  rus: {
    high: 'Отлично! Вы хорошо усвоили материал и ответили почти полностью.',
    good: 'Хорошо! Вы поняли основную идею, но упустили некоторые детали.',
    medium: 'Удовлетворительно. Вы уловили часть информации, но стоит перечитать материал.',
    low: 'Попробуйте ещё раз. Возможно, стоит внимательнее прослушать текст.',
  },
  pol: {
    high: 'Świetnie! Dobrze przyswoiłeś materiał i odpowiedziałeś niemal w całości.',
    good: 'Dobrze! Zrozumiałeś główną ideę, ale pominąłeś niektóre szczegóły.',
    medium: 'Zadowalająco. Złapałeś część informacji, ale warto przeczytać materiał ponownie.',
    low: 'Spróbuj jeszcze raz. Może warto uważniej przesłuchać tekst.',
  },
  eng: {
    high: 'Excellent! You have learned the material well and answered almost completely.',
    good: 'Good! You understood the main idea but missed some details.',
    medium: 'Satisfactory. You caught part of the information, but it is worth rereading the material.',
    low: 'Try again. Perhaps you should listen to the text more carefully.',
  },
};

const questionPrefixes: Record<Language, { tellMore: string; whatHappened: string; retell: string; mainIdea: string }> = {
  rus: {
    tellMore: 'Расскажите подробнее о:',
    whatHappened: 'Что произошло в',
    retell: 'Перескажите своими словами:',
    mainIdea: 'Какова главная мысль прочитанного текста?',
  },
  pol: {
    tellMore: 'Opowiedz więcej o:',
    whatHappened: 'Co się stało w roku',
    retell: 'Przepowiedz własnymi słowami:',
    mainIdea: 'Jaka jest główna myśl przeczytanego tekstu?',
  },
  eng: {
    tellMore: 'Tell more about:',
    whatHappened: 'What happened in',
    retell: 'Retell in your own words:',
    mainIdea: 'What is the main idea of the text?',
  },
};

export function useAI() {
  const [isGenerating, setIsGenerating] = useState(false);

  // Генерация вопросов на основе текста
  const generateQuestions = useCallback(async (text: string, language: Language = 'rus'): Promise<Question[]> => {
    setIsGenerating(true);

    try {
      const prefixes = questionPrefixes[language];
      
      // Разбиваем текст на предложения
      const sentences = text
        .replace(/([.!?])\s+/g, "$1|")
        .split("|")
        .filter(s => s.trim().length > 20);

      const questions: Question[] = [];
      let id = 1;

      // Создаём вопросы из ключевых предложений
      for (let i = 0; i < Math.min(sentences.length, 5); i++) {
        const sentence = sentences[i].trim();
        if (sentence.length < 30) continue;

        // Определяем тип вопроса
        const questionType = i % 3;
        let question = '';
        let answer = sentence;

        if (questionType === 0) {
          // Вопрос "Расскажите подробнее..."
          const topic = sentence.split(' ').slice(0, 5).join(' ');
          question = `${prefixes.tellMore} "${topic}..."`;
        } else if (questionType === 1) {
          // Вопрос "Когда/Где..."
          const yearMatch = sentence.match(/\d{4}/);
          if (yearMatch) {
            const year = yearMatch[0];
            question = `${prefixes.whatHappened} ${year}?`;
          } else {
            question = `${prefixes.tellMore} "${sentence.substring(0, 40)}..."?`;
          }
        } else {
          // Вопрос на понимание
          question = `${prefixes.retell} "${sentence.substring(0, 50)}..."`;
        }

        questions.push({
          id: id++,
          question,
          answer,
        });
      }

      // Если вопросов мало, добавим общие
      if (questions.length < 3) {
        questions.push({
          id: id++,
          question: prefixes.mainIdea,
          answer: text.substring(0, 200),
        });
      }

      return questions;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Оценка ответа пользователя
  const evaluateAnswer = useCallback(async (
    userAnswer: string,
    correctAnswer: string,
    language: Language = 'rus'
  ): Promise<{ score: number; feedback: string }> => {
    const messages = feedbackMessages[language];
    
    // Нормализуем ответы
    const normalize = (text: string) => 
      text.toLowerCase()
        .replace(/[.,!?;:"']/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const normalizedUser = normalize(userAnswer);
    const normalizedCorrect = normalize(correctAnswer);

    // Извлекаем ключевые слова (слова длиннее 4 символов)
    const extractKeywords = (text: string) => {
      return text.split(' ').filter(word => word.length > 4);
    };

    const userKeywords = extractKeywords(normalizedUser);
    const correctKeywords = extractKeywords(normalizedCorrect);

    // Считаем совпадения ключевых слов
    const matches = userKeywords.filter(uk => 
      correctKeywords.some(ck => ck.includes(uk) || uk.includes(ck))
    );

    // Рассчитываем оценку
    const keywordScore = correctKeywords.length > 0 
      ? Math.min(100, Math.round((matches.length / correctKeywords.length) * 100))
      : 50;

    // Дополнительная проверка на длину ответа
    const lengthScore = Math.min(20, Math.round(userAnswer.length / 20));
    
    const finalScore = Math.min(100, keywordScore + lengthScore);

    // Генерируем обратную связь
    let feedback = '';
    if (finalScore >= 80) {
      feedback = messages.high;
    } else if (finalScore >= 60) {
      feedback = messages.good;
    } else if (finalScore >= 40) {
      feedback = messages.medium;
    } else {
      feedback = messages.low;
    }

    return { score: finalScore, feedback };
  }, []);

  return {
    generateQuestions,
    evaluateAnswer,
    isGenerating,
  };
}
