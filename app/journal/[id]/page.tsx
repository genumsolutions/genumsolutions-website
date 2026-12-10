import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageIntro from "../../../components/PageIntro";
import PageShell from "../../../components/PageShell";
import { getJournalPosts } from "../../../lib/journal-store";

// U-48: no force-dynamic — generateStaticParams returns [] so every id
// renders on first request and is then cached, revalidated in the background
// (layout `revalidate = 300`). Journal edits bust this exact path via
// revalidateJournal(id).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = (await getJournalPosts()).find((p) => p.id === id);
  if (!post) return {};
  return {
    title: post.title,
    description: post.text.slice(0, 155),
    alternates: { canonical: `/journal/${post.id}` },
    openGraph: {
      title: post.title,
      description: post.text.slice(0, 155),
      url: `/journal/${post.id}`,
    },
  };
}

export default async function JournalPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const posts = await getJournalPosts();
  const post = posts.find((p) => p.id === id);
  if (!post) notFound();

  return (
    <PageShell>
      <PageIntro eyebrow={post.tag || "Journal"} title={post.title} body={post.text} />
      <section className="mx-auto max-w-3xl px-5 py-10 sm:py-14 lg:px-8">
        {(post.body || "")
          .split(/\n\s*\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
          .map((paragraph, index) => (
            <p key={index} className="mb-5 text-base leading-8 text-slate-700 last:mb-0">
              {paragraph}
            </p>
          ))}
        <Link
          href="/journal"
          className="mt-8 inline-flex items-center gap-1.5 text-sm font-black text-navy transition hover:gap-2.5"
        >
          &larr; Back to journal
        </Link>
      </section>
    </PageShell>
  );
}
