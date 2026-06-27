"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Pencil, Plus, ShieldCheck, Star, Trash2 } from "lucide-react";
import { useAchievementEntries, useSupportPhrases } from "@/hooks/use-supports";
import {
  deleteAchievementEntry,
  saveAchievementEntry,
  updateAchievementEntry,
} from "@/lib/achievementStorage";
import {
  deleteSupportPhrase,
  saveSupportPhrase,
  toggleFavoriteSupportPhrase,
  updateSupportPhrase,
} from "@/lib/supportStorage";
import type { AchievementEntry, SupportPhrase } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TAGS = ["тревога", "самокритика", "уверенность", "отношения", "стыд", "работа", "проявленность"];
const splitTags = (value: string) => value.split(",").map((tag) => tag.trim()).filter(Boolean);
const ACHIEVEMENT_TYPE_LABELS: Record<AchievementEntry["type"], string> = {
  achievement: "Достижение",
  win: "Победа",
  compliment: "Комплимент",
  hard_situation: "Сложная ситуация",
  change: "Изменение",
};

export function SupportsPageContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "achievements" ? "achievements" : "phrases";
  const phrases = useSupportPhrases();
  const achievements = useAchievementEntries();
  const [tab, setTab] = useState<"phrases" | "achievements">(initialTab);
  const [tag, setTag] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const phraseOfDay = useMemo(() => phrases[new Date().getDate() % Math.max(phrases.length, 1)], [phrases]);
  const filtered = phrases.filter((phrase) =>
    (!tag || phrase.tags.includes(tag)) && (!favoritesOnly || phrase.isFavorite)
  );
  return (
    <div className="space-y-6 pb-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight">Банк доказательств</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Личная база достижений, побед, комплиментов, сложных ситуаций и фраз, которые помогают видеть себя точнее.
        </p>
      </section>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1">
        <Button variant={tab === "phrases" ? "default" : "ghost"} onClick={() => setTab("phrases")}>
          Фразы
        </Button>
        <Button variant={tab === "achievements" ? "default" : "ghost"} onClick={() => setTab("achievements")}>
          Достижения
        </Button>
      </div>

      {tab === "phrases" ? (
        <>
          {phraseOfDay && (
            <Card className="bg-primary/10 ring-primary/15">
              <CardContent>
                <p className="text-xs font-medium text-primary">Фраза дня</p>
                <p className="mt-2 leading-relaxed">{phraseOfDay.text}</p>
              </CardContent>
            </Card>
          )}
          <PhraseForm />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!tag ? "default" : "outline"} onClick={() => setTag("")}>Все</Button>
            {TAGS.map((item) => (
              <Button key={item} size="sm" variant={tag === item ? "default" : "outline"} onClick={() => setTag(item)}>
                {item}
              </Button>
            ))}
            <Button size="sm" variant={favoritesOnly ? "default" : "outline"} onClick={() => setFavoritesOnly(!favoritesOnly)}>
              <Star /> Избранное
            </Button>
          </div>
          <div className="space-y-3">
            {filtered.map((phrase) => <PhraseCard key={phrase.id} phrase={phrase} />)}
            {filtered.length === 0 && <Empty text="Подходящих фраз пока нет." />}
          </div>
        </>
      ) : (
        <>
          <Card className="bg-primary/10 ring-primary/15">
            <CardContent className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-4" />
              </div>
              <p className="text-sm leading-relaxed">
                Ты уже сохранил {achievements.length} {achievementWord(achievements.length)}.
                {hardSituationCount(achievements) > 0
                  ? ` Ты уже справился с ${hardSituationCount(achievements)} сложными ситуациями.`
                  : ""}
              </p>
            </CardContent>
          </Card>
          <AchievementForm />
          <div className="space-y-3">
            {achievements.map((entry) => <AchievementCard key={entry.id} entry={entry} />)}
            {achievements.length === 0 && <Empty text="Здесь появятся факты о достижениях и изменениях." />}
          </div>
        </>
      )}
    </div>
  );
}

function PhraseForm({ phrase, onDone }: { phrase?: SupportPhrase; onDone?: () => void }) {
  const [text, setText] = useState(phrase?.text ?? "");
  const [context, setContext] = useState(phrase?.context ?? "");
  const [tags, setTags] = useState(phrase?.tags.join(", ") ?? "");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const data = { text: text.trim(), context: context.trim() || undefined, tags: splitTags(tags) };
    if (phrase) updateSupportPhrase(phrase.id, data);
    else saveSupportPhrase(data);
    if (!phrase) { setText(""); setContext(""); setTags(""); }
    onDone?.();
  };
  return (
    <Card>
      <CardContent>
        <form onSubmit={submit} className="space-y-3">
          <div className="flex items-center gap-2 font-medium"><Plus className="size-4 text-primary" />{phrase ? "Редактировать фразу" : "Добавить фразу"}</div>
          <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Фраза, которая помогает увидеть ситуацию точнее" required />
          <Input value={context} onChange={(event) => setContext(event.target.value)} placeholder="Когда она особенно полезна? Необязательно" />
          <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Теги через запятую" />
          <Button type="submit">{phrase ? "Сохранить изменения" : "Добавить фразу"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function PhraseCard({ phrase }: { phrase: SupportPhrase }) {
  const [editing, setEditing] = useState(false);
  if (editing) return <PhraseForm phrase={phrase} onDone={() => setEditing(false)} />;
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="leading-relaxed">{phrase.text}</p>
          <Button variant="ghost" size="icon-sm" onClick={() => toggleFavoriteSupportPhrase(phrase.id)} aria-label="Избранное">
            <Star className={phrase.isFavorite ? "fill-primary text-primary" : ""} />
          </Button>
        </div>
        {phrase.context && <p className="text-xs text-muted-foreground">{phrase.context}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {phrase.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
          <span className="flex-1" />
          <Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)} aria-label="Редактировать"><Pencil /></Button>
          <Button variant="ghost" size="icon-sm" onClick={() => deleteSupportPhrase(phrase.id)} aria-label="Удалить"><Trash2 /></Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AchievementForm({ entry, onDone }: { entry?: AchievementEntry; onDone?: () => void }) {
  const [type, setType] = useState<AchievementEntry["type"]>(entry?.type ?? "achievement");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [before, setBefore] = useState(entry?.before ?? "");
  const [after, setAfter] = useState(entry?.after ?? "");
  const [whatHelped, setWhatHelped] = useState(entry?.whatHelped ?? "");
  const [evidence, setEvidence] = useState(entry?.evidence ?? "");
  const [tags, setTags] = useState(entry?.tags.join(", ") ?? "");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    const data = { type, title: title.trim(), before: before.trim() || undefined, after: after.trim() || undefined, whatHelped, evidence, tags: splitTags(tags), date: entry?.date ?? new Date().toISOString().slice(0, 10) };
    if (entry) updateAchievementEntry(entry.id, data);
    else saveAchievementEntry(data);
    if (!entry) { setTitle(""); setBefore(""); setAfter(""); setWhatHelped(""); setEvidence(""); setTags(""); }
    onDone?.();
  };
  return (
    <Card>
      <CardContent>
        <form onSubmit={submit} className="space-y-3">
          <h2 className="font-medium">{entry ? "Редактировать запись" : "Что я хочу сохранить?"}</h2>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(ACHIEVEMENT_TYPE_LABELS) as AchievementEntry["type"][]).map((item) => (
              <Button
                key={item}
                type="button"
                variant={type === item ? "default" : "outline"}
                onClick={() => setType(item)}
              >
                {ACHIEVEMENT_TYPE_LABELS[item]}
              </Button>
            ))}
          </div>
          <Field label={getTitleLabel(type)}><Textarea value={title} onChange={(e) => setTitle(e.target.value)} required /></Field>
          {type === "change" && <>
            <Field label="Раньше было..."><Textarea value={before} onChange={(e) => setBefore(e.target.value)} /></Field>
            <Field label="Теперь стало..."><Textarea value={after} onChange={(e) => setAfter(e.target.value)} /></Field>
          </>}
          <Field label={type === "compliment" ? "Кто это сказал? Что было в контексте?" : "Что помогло мне с этим?"}><Textarea value={whatHelped} onChange={(e) => setWhatHelped(e.target.value)} /></Field>
          <Field label="Что это доказывает или напоминает обо мне?"><Textarea value={evidence} onChange={(e) => setEvidence(e.target.value)} /></Field>
          <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Теги через запятую" />
          <Button type="submit">{entry ? "Сохранить изменения" : "Сохранить запись"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function AchievementCard({ entry }: { entry: AchievementEntry }) {
  const [editing, setEditing] = useState(false);
  if (editing) return <AchievementForm entry={entry} onDone={() => setEditing(false)} />;
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div><Badge variant="secondary">{ACHIEVEMENT_TYPE_LABELS[entry.type]}</Badge><h3 className="mt-2 font-medium">{entry.title}</h3></div>
          <span className="text-xs text-muted-foreground">{entry.date}</span>
        </div>
        {entry.before && <p className="text-sm"><span className="text-muted-foreground">Раньше: </span>{entry.before}</p>}
        {entry.after && <p className="text-sm"><span className="text-muted-foreground">Теперь: </span>{entry.after}</p>}
        {entry.whatHelped && <p className="text-sm"><span className="text-muted-foreground">Помогло: </span>{entry.whatHelped}</p>}
        {entry.evidence && <p className="rounded-lg bg-secondary p-3 text-sm">{entry.evidence}</p>}
        <div className="flex flex-wrap gap-2">{entry.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}<span className="flex-1" /><Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)}><Pencil /></Button><Button variant="ghost" size="icon-sm" onClick={() => deleteAchievementEntry(entry.id)}><Trash2 /></Button></div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{text}</p>;
}

function getTitleLabel(type: AchievementEntry["type"]) {
  const labels: Record<AchievementEntry["type"], string> = {
    achievement: "Я добился...",
    win: "Моя маленькая победа...",
    compliment: "Мне сказали...",
    hard_situation: "Сложная ситуация, которую я пережил...",
    change: "Что изменилось?",
  };
  return labels[type];
}

function hardSituationCount(entries: AchievementEntry[]) {
  return entries.filter((entry) => entry.type === "hard_situation").length;
}

function achievementWord(count: number) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "доказательств";
  if (last === 1) return "доказательство";
  if (last >= 2 && last <= 4) return "доказательства";
  return "доказательств";
}
