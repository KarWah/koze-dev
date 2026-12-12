import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { ExternalLink, GitFork, ArrowLeft } from "lucide-react";

function projectHue(title: string) {
  return title.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
}

function toEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
    }
  } catch {
    // Return original URL if parsing fails
  }
  return url;
}

export default async function ProjectDetailPage(
  props: PageProps<"/[locale]/projects/[slug]">
) {
  const { locale, slug } = await props.params;
  const t = await getTranslations({ locale, namespace: "projects" });

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      media: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!project) notFound();

  const isSv = locale === "sv";
  const title = isSv ? project.titleSv : project.titleEn;
  const rawSummary = isSv ? project.descSv : project.descEn;
  const rawContent = isSv ? project.contentSv : project.contentEn;

  // Normalize any literal "\n" sequences stored in existing database entries
  const summary = rawSummary.replace(/\\n/g, "\n");
  const hasRichContent = Boolean(rawContent?.trim());
  const fullContent = (hasRichContent ? rawContent! : rawSummary).replace(
    /\\n/g,
    "\n"
  );

  const hue = projectHue(title);
  const gradientBg = `
    radial-gradient(circle at 0% 0%, hsl(${hue}, 40%, 20%) 0%, transparent 50%),
    radial-gradient(circle at 100% 100%, hsl(${(hue + 45) % 360}, 40%, 15%) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, hsl(${hue}, 20%, 10%) 0%, transparent 100%)
  `;
  const decoColor = `hsl(${hue}, 50%, 50%)`;

  return (
    <div>
      {/* 1. Hero Header */}
      <div
        className="relative overflow-hidden border-b border-stone-200/10 dark:border-white/5"
        style={{ background: gradientBg, backgroundColor: "#0a0a0a" }}
      >
        <div className="bg-noise absolute inset-0 mix-blend-overlay opacity-10" />

        {/* Subtle Decorative Initial */}
        <span
          className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 select-none text-[20rem] font-black leading-none opacity-20 blur-sm mix-blend-screen"
          style={{ color: decoColor }}
        >
          {title.charAt(0).toUpperCase()}
        </span>

        <div
          className={`relative z-10 mx-auto max-w-4xl px-6 pt-10 ${
            project.previewUrl ? "pb-24" : "pb-16"
          }`}
        >
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-white"
          >
            <ArrowLeft size={14} />
            {t("backToProjects")}
          </Link>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>

          {/* Show short summary in hero once a full Markdown case study is added */}
          {hasRichContent && (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
              {summary}
            </p>
          )}

          {/* Tech Stack & Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white"
                >
                  {tech}
                </span>
              ))}
            </div>

            {(project.liveUrl || project.repoUrl) && (
              <div className="flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-200"
                  >
                    <ExternalLink size={15} />
                    {t("liveDemo")}
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <GitFork size={15} />
                    {t("sourceCode")}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Body */}
      <div className="relative mx-auto max-w-4xl px-6 pb-20">
        {/* Primary Cover Image, Video, or Embed */}
        {project.previewUrl && (
          <div className="-mt-14 mb-12 overflow-hidden rounded-2xl border border-stone-200 bg-neutral-950 shadow-2xl dark:border-neutral-800">
            {project.previewType === "embed" ? (
              <div className="aspect-video w-full">
                <iframe
                  src={toEmbedUrl(project.previewUrl)}
                  title={title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : project.previewType === "video" ? (
              <video
                src={project.previewUrl}
                autoPlay
                loop
                muted
                playsInline
                controls
                className="w-full"
              />
            ) : (
              <Image
                src={project.previewUrl}
                alt={title}
                width={1600}
                height={900}
                priority
                className="h-auto w-full object-cover"
              />
            )}
          </div>
        )}

        {/* 3. Rich Markdown Explanation */}
        <article
          className={`prose prose-stone max-w-none dark:prose-invert prose-headings:tracking-tight prose-a:text-blue-500 ${
            !project.previewUrl ? "pt-12" : ""
          }`}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {fullContent}
          </ReactMarkdown>
        </article>

        {/* 4. Additional Screenshots, Clips & Videos Gallery */}
        {project.media.length > 0 && (
          <div className="mt-16 space-y-10 border-t border-stone-200 pt-12 dark:border-neutral-800">
            {project.media.map((item) => {
              const caption = isSv ? item.captionSv : item.captionEn;

              return (
                <figure
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100/70 dark:border-neutral-800 dark:bg-neutral-900/60"
                >
                  {item.type === "embed" ? (
                    <div className="aspect-video w-full">
                      <iframe
                        src={toEmbedUrl(item.url)}
                        title={caption || title}
                        loading="lazy"
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : item.type === "clip" ? (
                    <video
                      src={item.url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full"
                    />
                  ) : item.type === "video" ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full"
                    />
                  ) : (
                    <Image
                      src={item.url}
                      alt={caption || title}
                      width={1600}
                      height={900}
                      className="h-auto w-full"
                    />
                  )}

                  {caption && (
                    <figcaption className="border-t border-stone-200 px-5 py-3.5 text-sm text-stone-600 dark:border-neutral-800 dark:text-neutral-400">
                      {caption}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}