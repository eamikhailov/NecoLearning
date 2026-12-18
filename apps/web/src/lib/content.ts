import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { load as loadYaml } from "js-yaml";
import GithubSlugger from "github-slugger";

// Контент лежит в корне монорепо: NecoLearning/content
export const CONTENT_ROOT = path.resolve(process.cwd(), "../../content");
const COURSES_DIR = path.join(CONTENT_ROOT, "courses");

export type LessonMeta = {
  slug: string;
  title: string;
  order: number;
  file: string; // абсолютный путь
  format: "md" | "mdx";
  notionUrl?: string;
};

export type ModuleMeta = {
  slug: string;
  title: string;
  order: number;
  description?: string;
  lessons: LessonMeta[];
};

export type CourseMeta = {
  slug: string;
  title: string;
  description?: string;
  level?: string;
  tags?: string[];
  order: number;
  modules: ModuleMeta[];
};

export type Exercise = {
  id: string;
  title?: string;
  prompt?: string;
  starter?: string;
};

function readYaml<T>(file: string): T | null {
  if (!fs.existsSync(file)) return null;
  return loadYaml(fs.readFileSync(file, "utf8")) as T;
}

function isDir(p: string) {
  return fs.existsSync(p) && fs.statSync(p).isDirectory();
}

/** "02-select-from-where.mdx" -> { order: 2, slug: "select-from-where" } */
function parseName(name: string) {
  const base = name.replace(/\.(mdx?|ya?ml)$/i, "");
  const m = base.match(/^(\d+(?:[._]\d+)?)[-_](.+)$/);
  if (!m) return { order: Number.MAX_SAFE_INTEGER, slug: base };
  return { order: parseFloat(m[1].replace("_", ".")), slug: m[2] };
}

function loadLessons(moduleDir: string): LessonMeta[] {
  return fs
    .readdirSync(moduleDir)
    .filter((f) => /\.mdx?$/i.test(f) && !f.startsWith("_"))
    .map((f) => {
      const file = path.join(moduleDir, f);
      const { data } = matter(fs.readFileSync(file, "utf8"));
      const parsed = parseName(f);
      return {
        slug: parsed.slug,
        title: String(data.title ?? parsed.slug),
        order: typeof data.order === "number" ? data.order : parsed.order,
        file,
        format: f.toLowerCase().endsWith(".mdx") ? "mdx" : "md",
        notionUrl: data.notion_url,
      } satisfies LessonMeta;
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

function loadCourse(slug: string): CourseMeta | null {
  const dir = path.join(COURSES_DIR, slug);
  const info = readYaml<Partial<CourseMeta>>(path.join(dir, "course.yaml"));
  if (!info) return null;
  const modules = fs
    .readdirSync(dir)
    .filter((d) => isDir(path.join(dir, d)) && fs.existsSync(path.join(dir, d, "module.yaml")))
    .map((d) => {
      const m = readYaml<Partial<ModuleMeta>>(path.join(dir, d, "module.yaml")) ?? {};
      return {
        slug: d,
        title: m.title ?? d,
        order: m.order ?? parseName(d).order,
        description: m.description,
        lessons: loadLessons(path.join(dir, d)),
      };
    })
    .sort((a, b) => a.order - b.order);
  return {
    slug,
    title: info.title ?? slug,
    description: info.description,
    level: info.level,
    tags: info.tags,
    order: info.order ?? 0,
    modules,
  };
}

export function getCourses(): CourseMeta[] {
  if (!isDir(COURSES_DIR)) return [];
  return fs
    .readdirSync(COURSES_DIR)
    .map(loadCourse)
    .filter((c): c is CourseMeta => c !== null)
    .sort((a, b) => a.order - b.order);
}

export function getCourse(slug: string) {
  return loadCourse(slug);
}

export function lessonHref(course: string, mod: string, lesson: string) {
  return `/courses/${course}/${mod}/${lesson}`;
}

export function getLesson(courseSlug: string, moduleSlug: string, lessonSlug: string) {
  const course = loadCourse(courseSlug);
  if (!course) return null;
  const flat = course.modules.flatMap((m) => m.lessons.map((l) => ({ module: m, lesson: l })));
  const idx = flat.findIndex((x) => x.module.slug === moduleSlug && x.lesson.slug === lessonSlug);
  if (idx === -1) return null;
  const { module, lesson } = flat[idx];
  const { content } = matter(fs.readFileSync(lesson.file, "utf8"));
  const link = (x?: (typeof flat)[number]) =>
    x && { title: x.lesson.title, href: lessonHref(courseSlug, x.module.slug, x.lesson.slug) };
  return {
    course,
    module,
    lesson,
    source: content,
    prev: link(flat[idx - 1]),
    next: link(flat[idx + 1]),
  };
}

export function getExercise(courseSlug: string, id: string): Exercise | null {
  return readYaml<Exercise>(path.join(COURSES_DIR, courseSlug, "exercises", `${id}.yaml`));
}

/** Заголовки h2/h3 для оглавления «На этой странице» */
export function extractHeadings(source: string) {
  const slugger = new GithubSlugger();
  const out: { depth: number; text: string; id: string }[] = [];
  let inCode = false;
  for (const line of source.split("\n")) {
    if (/^\s*```/.test(line)) inCode = !inCode;
    if (inCode) continue;
    const m = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = m[2].replace(/[*_`]/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1");
      out.push({ depth: m[1].length, text, id: slugger.slug(text) });
    }
  }
  return out;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const ASSET_RE = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

/** Все картинки из content/courses/** — сегменты пути для статической сборки */
export function getAllAssetPaths(): string[][] {
  const out: string[][] = [];
  const walk = (dir: string, parts: string[]) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(path.join(dir, e.name), [...parts, e.name]);
      else if (ASSET_RE.test(e.name)) out.push([...parts, e.name]);
    }
  };
  if (isDir(COURSES_DIR)) walk(COURSES_DIR, []);
  return out;
}

/** Путь к картинке относительно файла урока -> URL раздачи */
export function resolveAssetUrl(lessonFile: string, src: string) {
  if (/^(https?:|data:|\/)/.test(src)) return src;
  const abs = path.resolve(path.dirname(lessonFile), src);
  const rel = path.relative(COURSES_DIR, abs);
  if (rel.startsWith("..")) return src;
  return `${BASE_PATH}/content-assets/${rel.split(path.sep).map(encodeURIComponent).join("/")}`;
}

export function resolveAssetFile(parts: string[]) {
  const abs = path.resolve(COURSES_DIR, ...parts);
  if (!abs.startsWith(COURSES_DIR + path.sep) || !fs.existsSync(abs)) return null;
  return abs;
}
