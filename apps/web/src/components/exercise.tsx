import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { PencilLine } from "lucide-react";
import { getExercise } from "@/lib/content";
import { ExerciseEditor } from "./exercise-editor";

type Props = {
  courseSlug: string;
  id?: string;
  title?: string;
  starter?: string;
  children?: React.ReactNode;
};

/** Задание: условие + редактор. Условие берётся из exercises/<id>.yaml или из children. */
export async function Exercise({ courseSlug, id, title, starter, children }: Props) {
  const data = id ? getExercise(courseSlug, id) : null;
  const heading = title ?? data?.title ?? "Задание";

  return (
    <section className="not-prose my-8 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
        <PencilLine className="size-4" /> {heading}
      </div>
      <div className="prose prose-sm mb-4 max-w-none dark:prose-invert">
        {data?.prompt ? (
          <MDXRemote source={data.prompt} options={{ mdxOptions: { format: "md", remarkPlugins: [remarkGfm] } }} />
        ) : children ? (
          children
        ) : id ? (
          <p className="text-destructive">Задание «{id}» не найдено.</p>
        ) : null}
      </div>
      <ExerciseEditor starter={(starter ?? data?.starter ?? "").replace(/\n$/, "")} />
    </section>
  );
}
