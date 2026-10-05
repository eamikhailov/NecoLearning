"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { CourseSidebar, type SidebarModule } from "./course-sidebar";

export function MobileNav(props: { courseTitle: string; courseHref: string; modules: SidebarModule[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted"
        aria-label="Открыть меню курса"
      >
        <Menu className="size-5" />
      </button>
      {open &&
        createPortal(
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-xs overflow-y-auto border-r border-border bg-background p-4 shadow-xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted"
                aria-label="Закрыть меню"
              >
                <X className="size-5" />
              </button>
            </div>
            <CourseSidebar {...props} onNavigate={() => setOpen(false)} />
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
}
