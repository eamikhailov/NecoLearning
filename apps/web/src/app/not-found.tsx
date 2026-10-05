import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Страница не найдена</h1>
      <p className="mt-3 text-muted-foreground">Возможно, урок ещё не опубликован.</p>
      <Link href="/" className="mt-6 inline-block text-primary hover:underline">
        На главную
      </Link>
    </main>
  );
}
