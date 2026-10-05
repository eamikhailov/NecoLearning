import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import { resolveAssetUrl } from "@/lib/content";
import { Exercise } from "./exercise";

type Props = { source: string; format: "md" | "mdx"; file: string; courseSlug: string };

export function MdxContent({ source, format, file, courseSlug }: Props) {
  const components = {
    img: ({ src, alt, ...rest }: React.ComponentProps<"img">) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...rest}
        src={typeof src === "string" ? resolveAssetUrl(file, src) : undefined}
        alt={alt ?? ""}
        loading="lazy"
        className="mx-auto rounded-lg border border-border"
      />
    ),
    table: (props: React.ComponentProps<"table">) => (
      <div className="overflow-x-auto">
        <table {...props} />
      </div>
    ),
    Exercise: (props: Omit<React.ComponentProps<typeof Exercise>, "courseSlug">) => (
      <Exercise {...props} courseSlug={courseSlug} />
    ),
  };

  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        blockJS: false,
        mdxOptions: {
          format,
          remarkPlugins: [remarkGfm],
          rehypePlugins: [
            rehypeSlug,
            [rehypePrettyCode, { theme: { light: "github-light", dark: "github-dark" }, keepBackground: false }],
          ],
        },
      }}
    />
  );
}
