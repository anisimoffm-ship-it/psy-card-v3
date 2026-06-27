"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Bandage, Brain, Sparkles } from "lucide-react";
import { ALL_PRACTICES } from "@/lib/practice-library";
import {
  APOTHECARY_PROBLEMS,
  detectProblem,
  MICRO_ACTIONS,
  recommendExercises,
  type ApothecaryProblem,
} from "@/lib/recommendationEngine";
import { APOTHECARY_CARDS, type ApothecaryCard } from "@/lib/wellbeing-content";
import type { LibraryExercise } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function ApothecaryPageContent() {
  const [description, setDescription] = useState("");
  const [problem, setProblem] = useState<ApothecaryProblem>();
  const [recommendations, setRecommendations] = useState<string[]>([]);

  const choose = (selected: ApothecaryProblem) => {
    setProblem(selected);
    setRecommendations(recommendExercises(selected));
  };

  const chooseCard = (card: ApothecaryCard) => {
    const problemByCard: Partial<Record<ApothecaryCard["id"], ApothecaryProblem>> = {
      anxiety: "anxiety",
      panic: "anxiety",
      self_criticism: "self_criticism",
      shame: "shame",
      loneliness: "loneliness",
      burnout: "burnout",
      sadness: "sadness",
      fear: "anxiety",
      anger: "anger",
      overload: "overload",
    };
    choose(problemByCard[card.id] ?? "anxiety");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!description.trim()) return;
    choose(detectProblem(description));
  };

  return (
    <div className="space-y-7 pb-8">
      <section className="space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <Bandage className="size-5" />
          <span className="text-xs font-medium uppercase tracking-wider">Помощь сейчас</span>
        </div>
        <h1 className="text-3xl font-medium tracking-tight">Психологическая аптечка</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Короткая помощь для сложного состояния: понять, поддержать себя и сделать один маленький шаг.
        </p>
      </section>

      {!problem ? (
        <>
          <section className="space-y-3">
            <h2 className="font-medium">Выберите карточку</h2>
            <div className="space-y-3">
              {APOTHECARY_CARDS.map((card) => (
                <ApothecarySupportCard key={card.id} card={card} onChoose={() => chooseCard(card)} />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-medium">Или выберите короткий запрос</h2>
            <div className="grid grid-cols-2 gap-2">
              {APOTHECARY_PROBLEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => choose(item.id)}
                  className="min-h-14 rounded-xl bg-card p-3 text-left text-xs leading-relaxed shadow-sm ring-1 ring-foreground/10 transition-colors hover:bg-secondary"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          <form onSubmit={submit} className="space-y-3">
            <h2 className="font-medium">Или опишите своими словами</h2>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Например: мне тревожно, потому что завтра сложный разговор."
              className="min-h-28 bg-card p-4 shadow-sm"
            />
            <Button type="submit" size="lg" className="w-full">
              Подобрать помощь <ArrowRight />
            </Button>
          </form>
        </>
      ) : (
        <Results
          problem={problem}
          ids={recommendations}
          onReset={() => {
            setProblem(undefined);
            setRecommendations([]);
          }}
        />
      )}
    </div>
  );
}

function ApothecarySupportCard({
  card,
  onChoose,
}: {
  card: ApothecaryCard;
  onChoose: () => void;
}) {
  return (
    <Card className="shadow-sm">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-primary">Состояние</p>
            <h3 className="mt-1 text-lg font-medium">{card.title}</h3>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onChoose}>
            Подобрать
          </Button>
        </div>
        <MiniLine label="Что сейчас происходит" value={card.whatHappens} />
        <MiniLine label="Поддержка" value={card.support} />
        <MiniLine label="Упражнение 30-60 секунд" value={card.exercise} />
        <MiniLine label="Следующий шаг" value={card.nextStep} />
      </CardContent>
    </Card>
  );
}

function Results({
  problem,
  ids,
  onReset,
}: {
  problem: ApothecaryProblem;
  ids: string[];
  onReset: () => void;
}) {
  const exercises = ids
    .map((id) => ALL_PRACTICES.find((item) => item.id === id))
    .filter((item): item is LibraryExercise => Boolean(item));
  return (
    <div className="space-y-6">
      <Card className="bg-secondary shadow-sm">
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="size-4" />
            <h2 className="font-medium">Попробуйте прямо сейчас</h2>
          </div>
          <p className="text-sm leading-relaxed">{MICRO_ACTIONS[problem]}</p>
        </CardContent>
      </Card>
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-medium">Подходящие карточки</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Начните с первой или выберите ту, которая сейчас кажется посильной.
          </p>
        </div>
        {exercises.map((exercise) => (
          <RecommendationCard key={exercise.id} exercise={exercise} />
        ))}
      </section>
      <Button variant="outline" className="w-full" onClick={onReset}>
        Выбрать другое состояние
      </Button>
    </div>
  );
}

function RecommendationCard({ exercise }: { exercise: LibraryExercise }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Brain className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-medium">{exercise.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {exercise.description}
          </p>
        </div>
        <Button render={<Link href={`/practices/${exercise.id}`} />} variant="outline" size="sm">
          Начать
        </Button>
      </CardContent>
    </Card>
  );
}

function MiniLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-medium uppercase text-muted-foreground">{label}</p>
      <p className="text-sm leading-relaxed">{value}</p>
    </div>
  );
}
