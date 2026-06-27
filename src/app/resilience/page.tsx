import { CalendarDays } from "lucide-react";
import { RESILIENCE_PROGRAM } from "@/lib/wellbeing-content";
import { Card, CardContent } from "@/components/ui/card";

export default function ResilienceProgramPage() {
  const themes = [...new Set(RESILIENCE_PROGRAM.map((day) => day.theme))];

  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <CalendarDays className="size-5" />
          <span className="text-xs font-medium uppercase tracking-wider">Лист заботы</span>
        </div>
        <h1 className="text-3xl font-medium tracking-tight">
          Лист заботы
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Мягкая история маленьких шагов. Здесь нет провала: можно просто
          продолжить с сегодняшнего дня.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-2">
        {themes.map((theme, index) => (
          <a
            key={theme}
            href={`#theme-${index + 1}`}
            className="rounded-xl bg-card p-3 text-xs font-medium leading-snug shadow-sm ring-1 ring-foreground/10 transition-colors hover:bg-secondary"
          >
            Дни {index * 5 + 1}-{index * 5 + 5}
            <span className="mt-1 block text-muted-foreground">{theme}</span>
          </a>
        ))}
      </section>

      {themes.map((theme, themeIndex) => {
        const days = RESILIENCE_PROGRAM.filter((day) => day.theme === theme);
        return (
          <section key={theme} id={`theme-${themeIndex + 1}`} className="scroll-mt-4 space-y-3">
            <div>
              <h2 className="text-xl font-medium">{theme}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Дни {themeIndex * 5 + 1}-{themeIndex * 5 + 5}
              </p>
            </div>
            <div className="space-y-3">
              {days.map((day) => (
                <Card key={day.day}>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-medium text-primary">
                        {day.day}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-medium">{day.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {day.practice}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-secondary/70 p-3 text-sm leading-relaxed">
                      {day.question}
                    </div>
                    <p className="text-sm leading-relaxed">
                      <span className="text-muted-foreground">Маленький шаг: </span>
                      {day.nextStep}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
