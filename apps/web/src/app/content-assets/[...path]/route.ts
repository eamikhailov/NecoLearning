import fs from "node:fs";
import path from "node:path";
import { getAllAssetPaths, resolveAssetFile } from "@/lib/content";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

// При статическом экспорте каждая картинка становится файлом в out/content-assets/**
export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllAssetPaths().map((path) => ({ path }));
}

/** Раздаёт картинки из content/courses/** */
export async function GET(_req: Request, ctx: RouteContext<"/content-assets/[...path]">) {
  const { path: parts } = await ctx.params;
  const file = resolveAssetFile(parts);
  const type = file && TYPES[path.extname(file).toLowerCase()];
  if (!file || !type) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(file), {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=300" },
  });
}
