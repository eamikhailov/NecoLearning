import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { CourseSidebar, type SidebarModule } from "@/components/course-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { getCourse, getCourses, lessonHref } from "@/lib/content";

export function generateStaticParams() {
  return getCourses().map((c) => ({ course: c.slug }));
}

export default async function CourseLayout({ children, params }: LayoutProps<"/courses/[course]">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const modules: SidebarModule[] = course.modules.map((m) => ({
    slug: m.slug,
    title: m.title,
    lessons: m.lessons.map((l) => ({ title: l.title, href: lessonHref(slug, m.slug, l.slug) })),
  }));
  const nav = { courseTitle: course.title, courseHref: `/courses/${slug}`, modules };

  return (
    <>
      <SiteHeader>
        <MobileNav {...nav} />
      </SiteHeader>
      <div className="mx-auto flex max-w-[90rem]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-72 shrink-0 overflow-y-auto border-r border-border px-4 py-6 lg:block">
          <CourseSidebar {...nav} />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}
