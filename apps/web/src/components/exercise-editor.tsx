"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import CodeMirror from "@uiw/react-codemirror";
import { sql, PostgreSQL } from "@codemirror/lang-sql";
import { Play, RotateCcw, Info } from "lucide-react";

export function ExerciseEditor({ starter = "" }: { starter?: string }) {
  const [code, setCode] = useState(starter);
  const [message, setMessage] = useState<string | null>(null);
  const { resolvedTheme } = useTheme();

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-border text-sm">
        <CodeMirror
          value={code}
          onChange={(v) => {
            setCode(v);
            setMessage(null);
          }}
          extensions={[sql({ dialect: PostgreSQL })]}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          minHeight="120px"
          basicSetup={{ foldGutter: false }}
          aria-label="Редактор SQL"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMessage("Проверка появится позже")}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Play className="size-4" /> Проверить
        </button>
        <button
          type="button"
          onClick={() => {
            setCode(starter);
            setMessage(null);
          }}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted"
        >
          <RotateCcw className="size-4" /> Сбросить
        </button>
      </div>
      {message && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
        >
          <Info className="mt-0.5 size-4 shrink-0" /> {message}
        </div>
      )}
    </div>
  );
}
