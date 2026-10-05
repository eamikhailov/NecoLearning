import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCourse, lessonHref } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/courses/[course]">): Promise<Metadata> {
  const { course } = await params;
  return { title: getCourse(course)?.title };
}

export default async function CoursePage({ params }: PageProps<"/courses/[course]">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  const first = course.modules.flatMap((m) => m.lessons.map((l) => lessonHref(slug, m.slug, l.slug)))[0];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <div className="flex flex-wrap gap-2">
        {course.tags?.map((t) => (
          <span key={t} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {t}
          </span>
        ))}
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{course.title}</h1>
      {course.description && <p className="mt-4 text-lg text-muted-foreground">{course.description}</p>}
      {first && (
        <Link
          href={first}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Начать обучение <ArrowRight className="size-4" />
        </Link>
      )}

      <h2 className="mb-4 mt-12 text-xl font-semibold">Программа курса</h2>
      <ol className="space-y-4">
        {course.modules.map((m, i) => (
          <li key={m.slug} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-sm text-muted-foreground">{String(i).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{m.title}</h3>
                {m.description && <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>}
                {m.lessons.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-sm">
                    {m.lessons.map((l) => (
                      <li key={l.slug}>
                        <Link href={lessonHref(slug, m.slug, l.slug)} className="text-primary hover:underline">
                          {l.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm italic text-muted-foreground">Уроки скоро появятся</p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
