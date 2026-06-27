import { DAILY_CARD_EXERCISES } from "./wellbeing-content";
import type {
  EntryFieldDefinition,
  LibraryCategory,
  LibraryExercise,
} from "./types";

export const PRACTICE_CATEGORIES = [
  "daily_anxiety",
  "daily_self_criticism",
  "daily_stress",
  "daily_burnout",
  "daily_emotions",
  "daily_self_esteem",
  "daily_mindfulness",
  "daily_gratitude",
  "daily_relationships",
  "daily_values",
  "daily_confidence",
  "daily_self_compassion",
  "support",
] as const satisfies readonly LibraryCategory[];

export type PracticeCategory = (typeof PRACTICE_CATEGORIES)[number];

export const PRACTICE_CATEGORY_DETAILS: Record<
  PracticeCategory,
  { title: string; description: string }
> = {
  daily_anxiety: {
    title: "Тревога",
    description: "Короткие практики для возвращения в настоящий момент.",
  },
  daily_self_criticism: {
    title: "Самокритика",
    description: "Мягкая работа с внутренним критиком и жесткими мыслями.",
  },
  daily_stress: {
    title: "Стресс",
    description: "Мини-шаги для снижения нагрузки и выбора следующего действия.",
  },
  daily_burnout: {
    title: "Выгорание",
    description: "Практики восстановления и уменьшения давления.",
  },
  daily_emotions: {
    title: "Эмоции",
    description: "Замечайте чувства и потребности без оценки.",
  },
  daily_self_esteem: {
    title: "Самооценка",
    description: "Собирайте реальные факты о себе и своих усилиях.",
  },
  daily_mindfulness: {
    title: "Осознанность",
    description: "Возвращайтесь к телу, дыханию и текущему моменту.",
  },
  daily_gratitude: {
    title: "Благодарность",
    description: "Замечайте опоры, которые уже есть в дне.",
  },
  daily_relationships: {
    title: "Отношения",
    description: "Маленькие шаги к связи, ясности и границам.",
  },
  daily_values: {
    title: "Ценности",
    description: "Выбирайте действия, которые связаны с важным.",
  },
  daily_confidence: {
    title: "Уверенность",
    description: "Тренируйте смелость через безопасные микро-действия.",
  },
  daily_self_compassion: {
    title: "Самосострадание",
    description: "Практики бережности вместо давления.",
  },
  support: {
    title: "Банк доказательств",
    description: "Сохраняйте факты, победы, комплименты и опорные фразы.",
  },
};

const text = (id: string, label: string): EntryFieldDefinition => ({
  id,
  label,
  type: "textarea",
  placeholder: "Одной короткой фразы достаточно.",
});

const SUPPORT_EXERCISES: LibraryExercise[] = [
  {
    id: "support_phrases",
    title: "Фразы поддержки",
    description: "Соберите собственные фразы для трудных моментов.",
    category: "support",
    fields: [],
    guide: {
      purpose: "Личная фраза помогает быстрее вспомнить бережный и реалистичный взгляд.",
      steps: ["Выберите состояние.", "Запишите фразу, которая признает чувство и поддерживает."],
      example: ["Это тревога говорит со мной. Я могу позаботиться о себе прямо сейчас."],
      ifDifficult: "Начните с фразы, которую сказали бы близкому человеку.",
    },
  },
  {
    id: "achievement_changes",
    title: "Банк доказательств",
    description: "Сохраняйте достижения, победы, комплименты и сложные ситуации, которые пережили.",
    category: "support",
    fields: [text("evidence", "Что я хочу сохранить как доказательство?")],
    guide: {
      purpose: "Банк доказательств помогает видеть себя через реальные факты, а не через настроение.",
      steps: ["Запишите один факт.", "Добавьте, что он напоминает о вас.", "Вернитесь к записи в трудный момент."],
      example: ["Я пережил сложный разговор и всё равно спокойно завершил день."],
      ifDifficult: "Запишите только событие без вывода о себе.",
    },
  },
];

export const ALL_PRACTICES: LibraryExercise[] = [
  ...DAILY_CARD_EXERCISES,
  ...SUPPORT_EXERCISES,
];

export const CBT_EXERCISE_IDS = new Set<string>();

export function getUnifiedPractice(id: string) {
  return ALL_PRACTICES.find((exercise) => exercise.id === id);
}
