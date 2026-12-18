import type { NextConfig } from "next";

// STATIC_EXPORT=1 — сборка в статические файлы (apps/web/out) для GitHub Pages.
// NEXT_PUBLIC_BASE_PATH — подпапка сайта, например "/NecoLearning".
const isExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" as const, trailingSlash: true } : {}),
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
