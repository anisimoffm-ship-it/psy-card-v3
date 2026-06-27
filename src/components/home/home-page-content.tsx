"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartPulse, Leaf, RotateCcw } from "lucide-react";
import {
  CHECK_IN_STATES,
  DAILY_MICRO_CARDS,
  type DailyCardCategory,
  type StateSupportCard,
} from "@/lib/wellbeing-content";
import { formatDisplayDate, getGreeting } from "@/lib/date";
import {
  EXERCISE_STORAGE_CHANGED,
  getDailyCompletedDates,
  getTodayExerciseResponse,
  isDailyCompleted,
  type ExerciseResponse,
} from "@/lib/exercise-storage";
import { ExerciseResponseSummary, ExerciseRunner } from "@/components/exercises/exercise-runner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type RitualStep = "checkIn" | "support" | "card";

const PRIMARY_CHECK_IN_IDS: StateSupportCard["id"][] = ["anxiety", "stress", "tiredness", "okay"];

const STATE_TO_CATEGORY: Partial<Record<StateSupportCard["id"], DailyCardCategory>> = {
  anxiety: "Тревога",
  self_criticism: "Самокритика",
  stress: "Стресс",
  tiredness: "Выгорание",
  sadness: "Эмоции",
  anger: "Эмоции",
  burnout: "Выгорание",
  loneliness: "Отношения",
  unclear: "Осознанность",
  okay: "Благодарность",
};

export function HomePageContent() {
  const [step, setStep] = useState<RitualStep>("checkIn");
  const [selectedState, setSelectedState] = useState<StateSupportCard>();
  const [showAllStates, setShowAllStates] = useState(false);
  const [cardOffset, setCardOffset] = useState(0);
  const [completedToday, setCompletedToday] = useState(false);
  const [completedDates, setCompletedDates] = useState<string[]>([]);
  const [todayResponse, setTodayResponse] = useState<ExerciseResponse>();
  const [showResponse, setShowResponse] = useState(false);

  const todayCard = useMemo(() => {
    const dayIndex = new Date().getDate() - 1;
    const category = selectedState ? STATE_TO_CATEGORY[selectedState.id] : undefined;
    const pool = category
      ? DAILY_MICRO_CARDS.filter((card) => card.category === category)
      : DAILY_MICRO_CARDS;
    return pool[(dayIndex + cardOffset) % pool.length] ?? DAILY_MICRO_CARDS[dayIndex % DAILY_MICRO_CARDS.length];
  }, [cardOffset, selectedState]);

  const responseCard = useMemo(
    () => DAILY_MICRO_CARDS.find((card) => card.id === todayResponse?.cardId) ?? todayCard,
    [todayResponse?.cardId, todayCard],
  );

  useEffect(() => {
    const syncExerciseState = () => {
      setCompletedToday(isDailyCompleted());
      setCompletedDates(getDailyCompletedDates());
      setTodayResponse(getTodayExerciseResponse());
    };
    syncExerciseState();
    window.addEventListener("storage", syncExerciseState);
    window.addEventListener(EXERCISE_STORAGE_CHANGED, syncExerciseState);
    return () => {
      window.removeEventListener("storage", syncExerciseState);
      window.removeEventListener(EXERCISE_STORAGE_CHANGED, syncExerciseState);
    };
  }, []);

  const chooseState = (state: StateSupportCard) => {
    setSelectedState(state);
    setStep("support");
    setShowAllStates(false);
    setShowResponse(false);
  };

  const resetRitual = () => {
    setSelectedState(undefined);
    setStep("checkIn");
    setShowAllStates(false);
    setCardOffset(0);
  };

  const requestAnotherCard = () => {
    setCardOffset((offset) => offset + 1);
    setStep("card");
    setShowResponse(false);
  };

  if (completedToday) {
    return (
      <div className="space-y-6 pb-8">
        <TodayHeader eyebrow="Сегодня" title="Ты уже сделал маленький шаг." />
        <Card className="bg-primary/10 ring-primary/15">
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CheckCircle2 className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="font-medium">На сегодня достаточно.</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Ответ сохранен. Можно просто вернуться завтра.
                </p>
              </div>
            </div>
            <DailyCareLeaf completedDates={completedDates} completedToday={completedToday} />
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="w-full"
              onClick={() => setShowResponse((value) => !value)}
            >
              Посмотреть ответ
            </Button>
            {showResponse && todayResponse && (
              <ExerciseResponseSummary card={responseCard} values={todayResponse.values} />
            )}
          </CardContent>
        </Card>
        <QuietLinks />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {step === "checkIn" && (
        <>
          <TodayHeader
            eyebrow={formatDisplayDate()}
            title="Как ты сейчас?"
            description={`${getGreeting()}. Выбери то, что ближе. Одного ответа достаточно.`}
          />
          <StateCheckIn
            showAll={showAllStates}
            onSelect={chooseState}
            onShowMore={() => setShowAllStates(true)}
          />
          <SubtleEmergencyLink />
        </>
      )}

      {step === "support" && selectedState && (
        <>
          <TodayHeader eyebrow="Поддержка" title="Сначала заметим состояние." />
          <Card>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <HeartPulse className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-primary">Сейчас это похоже на</p>
                  <h2 className="mt-1 text-xl font-medium">{selectedState.title}</h2>
                </div>
              </div>
              <p className="rounded-xl bg-secondary/70 p-4 text-sm leading-relaxed">
                {selectedState.whatHappens}
              </p>
              <p className="text-lg leading-relaxed">{selectedState.support}</p>
              <Button type="button" size="lg" className="w-full" onClick={() => setStep("card")}>
                Получить карточку
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={resetRitual}>
                <RotateCcw /> Выбрать другое состояние
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {step === "card" && selectedState && (
        <>
          <TodayHeader
            eyebrow="Карточка дня"
            title={todayCard.title}
            description="Одно маленькое действие. Можно сделать спокойно и коротко."
          />
          <Card>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                <span className="rounded-lg bg-secondary px-2 py-1">{todayCard.category}</span>
                <span className="rounded-lg bg-secondary px-2 py-1">{todayCard.duration}</span>
                <span className="rounded-lg bg-secondary px-2 py-1">{todayCard.difficulty}</span>
              </div>
              <p className="rounded-xl bg-secondary/70 p-4 text-sm leading-relaxed">
                {todayCard.support}
              </p>
              <ExerciseRunner
                key={todayCard.id}
                card={todayCard}
                variant="compact"
                onCompletedForToday={() => {
                  setCompletedToday(true);
                  setCompletedDates(getDailyCompletedDates());
                  setTodayResponse(getTodayExerciseResponse());
                  setShowResponse(false);
                }}
                onRequestAnother={requestAnotherCard}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function TodayHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="space-y-2">
      <p className="text-sm capitalize text-muted-foreground">{eyebrow}</p>
      <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
      {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
    </section>
  );
}

function StateCheckIn({
  showAll,
  onSelect,
  onShowMore,
}: {
  showAll: boolean;
  onSelect: (state: StateSupportCard) => void;
  onShowMore: () => void;
}) {
  const primary = CHECK_IN_STATES.filter((item) => PRIMARY_CHECK_IN_IDS.includes(item.id));
  const secondary = CHECK_IN_STATES.filter((item) => !PRIMARY_CHECK_IN_IDS.includes(item.id));
  const states = showAll ? [...primary, ...secondary] : primary;

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {states.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className="min-h-16 rounded-xl bg-card px-3 py-3 text-left text-sm font-medium leading-tight shadow-sm ring-1 ring-foreground/10 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.title}
          </button>
        ))}
      </div>
      {!showAll && (
        <Button type="button" variant="ghost" className="w-full" onClick={onShowMore}>
          Другие состояния
        </Button>
      )}
    </section>
  );
}

function DailyCareLeaf({
  completedDates,
  completedToday,
}: {
  completedDates: string[];
  completedToday: boolean;
}) {
  const visibleDays = Array.from({ length: 7 }, (_, index) => index);
  return (
    <div className="rounded-xl bg-card/80 p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Leaf className="size-4 text-primary" />
          <p className="text-[11px] font-medium uppercase text-muted-foreground">Лист заботы</p>
        </div>
        <p className="text-xs text-muted-foreground">{completedDates.length} дней</p>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {visibleDays.map((day) => (
          <span
            key={day}
            className={
              day === 6 && completedToday
                ? "h-2.5 rounded-full bg-primary"
                : "h-2.5 rounded-full bg-secondary"
            }
          />
        ))}
      </div>
    </div>
  );
}

function SubtleEmergencyLink() {
  return (
    <Link
      href="/apothecary"
      className="block rounded-xl border border-dashed border-border p-4 text-sm leading-relaxed text-muted-foreground transition-colors hover:bg-secondary/60"
    >
      Если сейчас тяжело, можно открыть аптечку на 30 секунд.
    </Link>
  );
}

function QuietLinks() {
  return (
    <section className="grid grid-cols-1 gap-3">
      <HomeLink href="/supports" title="Банк доказательств" />
      <HomeLink href="/resilience" title="Лист заботы" />
      <HomeLink href="/apothecary" title="Психологическая аптечка" />
    </section>
  );
}

function HomeLink({ href, title }: { href: string; title: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl bg-card p-4 text-sm font-medium shadow-sm ring-1 ring-foreground/10 transition-colors hover:bg-secondary"
    >
      {title}
      <ArrowRight className="size-4 text-primary" />
    </Link>
  );
}
