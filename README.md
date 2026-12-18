# NecoLearning

Платформа для обучения навыкам работы с данными. Сейчас это прототип: сайт показывает учебный контент курса по SQL. Проверки заданий и учебных баз пока нет, вместо них заглушки.

## Запуск

Нужен Node.js 20+.

```bash
npm install
npm run dev
```

Сайт откроется на http://localhost:3000.

Прод-сборка: `npm run build && npm run start`. Через Docker: `docker compose up --build`.

## Публикация

Сайт публикуется на GitHub Pages: при каждом пуше в `main` workflow `.github/workflows/deploy.yml` собирает статическую версию и выкладывает её.

Собрать её локально: `STATIC_EXPORT=1 npm run build`, результат окажется в `apps/web/out`. Если сайт живёт в подпапке, её задаёт `NEXT_PUBLIC_BASE_PATH` (например `/NecoLearning`).

## Структура

```
apps/web/        фронтенд: Next.js (App Router), TypeScript, Tailwind
apps/api/        бэкенд на FastAPI (появится позже)
apps/runner/     проверка SQL-заданий (появится позже)
content/courses/ контент курсов: Markdown/MDX + YAML
```

## Как устроен контент

Контент хранится в git как обычные файлы, код при правке текста менять не нужно.

```
content/courses/sql/
  course.yaml              название, описание, теги курса
  images/                  картинки
  exercises/<id>.yaml      задания (условие + заготовка кода)
  00-intro/
    module.yaml            title, order, description модуля
    01-install.mdx         урок
  02-beginner/
    01-what-is-sql.mdx
    02-select-from-where.mdx
  ...
```

**Урок**: файл `NN-slug.md` или `NN-slug.mdx` в папке модуля. Адрес урока: `/courses/sql/<папка модуля>/<slug>`. Frontmatter:

```yaml
---
title: 2. SELECT, FROM, WHERE
order: 2            # необязательно, иначе берётся из префикса NN
notion_url: https://www.notion.so/...   # необязательно
---
```

- `.md` — чистый Markdown (так безопаснее для текста из Notion: `<` и `{` не ломают разбор).
- `.mdx` — Markdown + компоненты, например задания.
- Картинки: относительный путь от файла урока, например `![схема](../images/er.png)`.
- Блоки кода с языком `sql` подсвечиваются.

**Задание** (только в `.mdx`):

```mdx
<Exercise id="select-basic" />            {/* условие из exercises/select-basic.yaml */}

<Exercise title="Задание 2" starter="SELECT *">
  Условие прямо в уроке.
</Exercise>
```

В `npm run dev` правки контента видны после обновления страницы. В прод-режиме нужна пересборка.
