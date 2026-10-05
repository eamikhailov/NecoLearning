import Link from "next/link";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { getCourses } from "@/lib/content";
import { plural } from "@/lib/utils";

export default function Home() {
  const courses = getCourses();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="mb-12 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Учимся работать с данными</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Практические курсы для аналитиков: понятная теория, примеры и задания прямо в браузере.
          </p>
        </section>

        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Курсы</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {courses.map((c) => {
            const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);
            return (
              <Link
                key={c.slug}
                href={`/courses/${c.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 font-mono text-lg font-bold text-primary">
                  {c.slug.toUpperCase().slice(0, 3)}
                </div>
                <h3 className="text-xl font-semibold">{c.title}</h3>
                {c.description && <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.description}</p>}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="size-4" /> {plural(c.modules.length, ["модуль", "модуля", "модулей"])}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="size-4" /> {plural(lessons, ["урок", "урока", "уроков"])}
                  </span>
                  {c.level && <span>{c.level}</span>}
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Открыть курс <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
