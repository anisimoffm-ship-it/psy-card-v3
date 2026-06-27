"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, Search } from "lucide-react";
import {
  ALL_PRACTICES,
  PRACTICE_CATEGORIES,
  PRACTICE_CATEGORY_DETAILS,
  type PracticeCategory,
} from "@/lib/practice-library";
import type { LibraryExercise } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function ExerciseCard({ exercise }: { exercise: LibraryExercise }) {
  const href = getPracticeHref(exercise.id);
  return (
    <Card>
      <CardContent className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BookOpen className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-medium">{exercise.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {exercise.description}
          </p>
        </div>
        <Button render={<Link href={href} />} variant="outline" size="sm">
          {exercise.id === "support_phrases" || exercise.id === "achievement_changes"
            ? "Открыть"
            : "Начать"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function PracticesPageContent() {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("ru");

  const filteredByCategory = useMemo(
    () =>
      Object.fromEntries(
        PRACTICE_CATEGORIES.map((category) => {
          const categoryDetails = PRACTICE_CATEGORY_DETAILS[category];
          const exercises = ALL_PRACTICES.filter((exercise) => {
            if (exercise.category !== category) return false;
            if (!normalizedQuery) return true;
            return [exercise.title, exercise.description, categoryDetails.title]
              .join(" ")
              .toLocaleLowerCase("ru")
              .includes(normalizedQuery);
          });
          return [category, exercises];
        })
      ) as Record<PracticeCategory, LibraryExercise[]>,
    [normalizedQuery]
  );

  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight">Ежедневные карточки</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Библиотека коротких упражнений на 30 секунд - 3 минуты: одна карточка,
          одна идея, один маленький шаг.
        </p>
      </section>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск по карточкам и категориям"
          className="h-11 pl-9"
        />
      </div>

      {!normalizedQuery && (
        <section className="space-y-3">
          <h2 className="text-xl font-medium">Категории</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRACTICE_CATEGORIES.map((category) => {
              const details = PRACTICE_CATEGORY_DETAILS[category];
              const count = filteredByCategory[category].length;
              return (
                <Link key={category} href={`#${category}`}>
                  <Card className="h-full transition-colors hover:bg-muted/40">
                    <CardContent className="flex h-full items-start justify-between gap-3">
                      <div>
                        <h3 className="font-medium">{details.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {details.description}
                        </p>
                        <p className="mt-3 text-xs font-medium text-primary">
                          {count} {exerciseWord(count)}
                        </p>
                      </div>
                      <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {PRACTICE_CATEGORIES.map((category) => {
        const exercises = filteredByCategory[category];
        if (exercises.length === 0) return null;
        return (
          <section key={category} id={category} className="scroll-mt-4 space-y-3">
            <div>
              <h2 className="text-xl font-medium">
                {PRACTICE_CATEGORY_DETAILS[category].title}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {PRACTICE_CATEGORY_DETAILS[category].description}
              </p>
            </div>
            <div className="space-y-3">
              {exercises.map((exercise) => (
                <ExerciseCard key={exercise.id} exercise={exercise} />
              ))}
            </div>
          </section>
        );
      })}

      {normalizedQuery &&
        PRACTICE_CATEGORIES.every((category) => filteredByCategory[category].length === 0) && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            По вашему запросу карточки не найдены.
          </p>
        )}
    </div>
  );
}

function exerciseWord(count: number) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "карточек";
  if (last === 1) return "карточка";
  if (last >= 2 && last <= 4) return "карточки";
  return "карточек";
}

function getPracticeHref(id: string) {
  if (id === "support_phrases") return "/supports";
  if (id === "achievement_changes") return "/supports?tab=achievements";
  return `/practices/${id}`;
}
