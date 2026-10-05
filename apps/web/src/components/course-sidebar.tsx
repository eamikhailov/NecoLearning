"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type SidebarModule = {
  slug: string;
  title: string;
  lessons: { title: string; href: string }[];
};

export function CourseSidebar({
  courseTitle,
  courseHref,
  modules,
  onNavigate,
}: {
  courseTitle: string;
  courseHref: string;
  modules: SidebarModule[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1 text-sm" aria-label="Содержание курса">
      <Link
        href={courseHref}
        onClick={onNavigate}
        className={cn(
          "mb-3 block rounded-md px-2 py-1.5 font-semibold",
          pathname === courseHref ? "bg-primary/10 text-primary" : "hover:bg-muted",
        )}
      >
        {courseTitle}
      </Link>
      {modules.map((m) => (
        <ModuleGroup key={m.slug} module={m} pathname={pathname} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}

function ModuleGroup({
  module,
  pathname,
  onNavigate,
}: {
  module: SidebarModule;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = module.lessons.some((l) => l.href === pathname);
  const [open, setOpen] = useState(true);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left font-medium hover:bg-muted",
          active && "text-foreground",
        )}
        aria-expanded={open}
      >
        <ChevronRight className={cn("size-4 shrink-0 text-muted-foreground transition", open && "rotate-90")} />
        {module.title}
      </button>
      {open && (
        <ul className="mb-2 ml-[1.05rem] border-l border-border">
          {module.lessons.length === 0 && (
            <li className="py-1 pl-4 text-xs italic text-muted-foreground">Уроки скоро появятся</li>
          )}
          {module.lessons.map((l) => {
            const current = l.href === pathname;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={onNavigate}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "-ml-px block border-l py-1 pl-4 pr-2",
                    current
                      ? "border-primary font-medium text-primary"
                      : "border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground",
                  )}
                >
                  {l.title}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
