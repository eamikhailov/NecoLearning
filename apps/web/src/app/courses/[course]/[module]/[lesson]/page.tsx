import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { MdxContent } from "@/components/mdx-content";
import { extractHeadings, getCourses, getLesson } from "@/lib/content";
import { cn } from "@/lib/utils";

type Props = PageProps<"/courses/[course]/[module]/[lesson]">;

export function generateStaticParams() {
  return getCourses().flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c.slug, module: m.slug, lesson: l.slug }))),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  return { title: getLesson(p.course, p.module, p.lesson)?.lesson.title };
}

export default async function LessonPage({ params }: Props) {
  const p = await params;
  const data = getLesson(p.course, p.module, p.lesson);
  if (!data) notFound();
  const { course, module, lesson, source, prev, next } = data;
  const headings = extractHeadings(source);

  return (
    <div className="flex">
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-10">
        <article className="mx-auto max-w-3xl">
          <nav className="mb-3 text-sm text-muted-foreground" aria-label="Хлебные крошки">
            <Link href={`/courses/${course.slug}`} className="hover:text-foreground">
              {course.title}
            </Link>
            <span className="mx-1.5">/</span>
            <span>{module.title}</span>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
          {lesson.notionUrl && (
            <a
              href={lesson.notionUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              Исходник в Notion <ExternalLink className="size-3" />
            </a>
          )}

          <div className="lesson-prose prose prose-slate mt-8 max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-img:my-6">
            <MdxContent source={source} format={lesson.format} file={lesson.file} courseSlug={course.slug} />
          </div>

          <div className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
            {prev ? <Pager href={prev.href} title={prev.title} dir="prev" /> : <span />}
            {next && <Pager href={next.href} title={next.title} dir="next" />}
          </div>
        </article>
      </main>

      {headings.length > 0 && (
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto py-10 pr-6 xl:block">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">На этой странице</p>
          <ul className="space-y-1.5 text-sm">
            {headings.map((h) => (
              <li key={h.id} className={cn(h.depth === 3 && "pl-3")}>
                <a href={`#${h.id}`} className="text-muted-foreground hover:text-foreground">
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}

function Pager({ href, title, dir }: { href: string; title: string; dir: "prev" | "next" }) {
  const isNext = dir === "next";
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col rounded-xl border border-border p-4 transition hover:border-primary/50",
        isNext && "sm:col-start-2 sm:items-end sm:text-right",
      )}
    >
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        {!isNext && <ArrowLeft className="size-3.5" />}
        {isNext ? "Следующий урок" : "Предыдущий урок"}
        {isNext && <ArrowRight className="size-3.5" />}
      </span>
      <span className="mt-1 font-medium text-primary">{title}</span>
    </Link>
  );
}
