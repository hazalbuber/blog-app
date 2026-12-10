"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { CommentIcon, HeartIcon } from "./_components/Icons";
import { MostLiked } from "./_components/MostLiked";

type Post = Entity<"posts">;
type CountRow = { value: string; count: number };
type Counts = Record<string, number>;

const PAGE_SIZE = 5;
const EXCERPT_LENGTH = 200;

// Excerpt is a short preview of the post content, used on the home page.
function excerpt(content: string): string {
  if (content.length <= EXCERPT_LENGTH) return content;
  const cut = content.slice(0, EXCERPT_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function toCounts(rows: unknown): Counts {
  const counts: Counts = {};
  for (const row of (rows as CountRow[] | undefined) ?? []) {
    counts[row.value] = Number(row.count);
  }
  return counts;
}

export default function Home() {
  const { GET_POSTS, GET_LIKES, GET_COMMENTS } = useApiActions();

  const [posts, setPosts] = useState<Post[]>();
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [likeCounts, setLikeCounts] = useState<Counts>({});
  const [commentCounts, setCommentCounts] = useState<Counts>({});
  const [error, setError] = useState(false);
  const query = useSearchParams().get("q")?.trim() ?? "";

  function loadCounts(postIds: string[]) {
    if (postIds.length === 0) return;
    const query = {
      groupBy: "post_id",
      filters: [{ field: "post_id", operator: "in" as const, value: postIds }],
      limit: postIds.length,
    };
    GET_LIKES.start({
      payload: query,
      onAfterHandle: (response) =>
        setLikeCounts((prev) => ({
          ...prev,
          ...toCounts(response.data?.items),
        })),
    });
    GET_COMMENTS.start({
      payload: query,
      onAfterHandle: (response) =>
        setCommentCounts((prev) => ({
          ...prev,
          ...toCounts(response.data?.items),
        })),
    });
  }

  function loadPage(pageNumber: number) {
    setError(false);
    GET_POSTS.start({
      payload: {
        sort: [{ field: "created_at", direction: "desc" }],
        filters: query
          ? [{ field: "title", operator: "ilike", value: `%${query}%` }]
          : [],
        page: pageNumber,
        limit: PAGE_SIZE,
      },
      onAfterHandle: (response) => {
        const items = response.data?.items ?? [];

        setPosts((prev) =>
          pageNumber === 1 ? items : [...(prev ?? []), ...items],
        );
        setHasMore(Boolean(response.data?.meta?.hasNextPage));
        setPage(pageNumber);
        loadCounts(items.map((post) => post.id));
      },
      onErrorHandle: () => setError(true),
    });
  }

  useEffect(() => {
    setPosts(undefined);
    loadPage(1);
  }, [query]);

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className="flex w-full max-w-6xl items-start gap-8">
        <div className="min-w-0 max-w-4xl flex-1">
          {query ? (
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h1 className="min-w-0 truncate text-3xl font-semibold tracking-tight">
                Results for “{query}”
              </h1>
              <Link
                href="/"
                className="shrink-0 text-sm text-zinc-500 hover:underline"
              >
                Clear
              </Link>
            </div>
          ) : (
            <h1 className="mb-6 text-3xl font-semibold tracking-tight">
              Latest posts
            </h1>
          )}

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              Could not load posts.{" "}
              <button
                type="button"
                onClick={() => loadPage(1)}
                className="underline"
              >
                Try again
              </button>
            </p>
          )}

          {posts === undefined && !error ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : posts?.length === 0 ? (
            <p className="text-sm text-zinc-500">
              {query ? "No posts found." : "No posts yet."}
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {posts?.map((post) => (
                <li
                  key={post.id}
                  className="flex gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {post.coverImage && (
                    <Link
                      href={`/posts/${post.slug}`}
                      className="block w-64 shrink-0"
                    >
                      {/* biome-ignore lint/performance/noImgElement: served by the backend CDN (/cdn rewrite) with its own caching; next/image optimization not needed */}
                      <img
                        src={`/cdn/${post.coverImage}`}
                        alt={post.title}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    </Link>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold tracking-tight">
                      <Link
                        href={`/posts/${post.slug}`}
                        className="hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                    <p className="mt-3 whitespace-pre-line  wrap-break-word text-sm text-zinc-700 dark:text-zinc-300">
                      {excerpt(post.content)}
                    </p>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4 text-zinc-500">
                        <span
                          title="Likes"
                          className="flex items-center gap-1.5"
                        >
                          <HeartIcon />
                          {likeCounts[post.id] ?? 0}
                        </span>
                        <span
                          title="Comments"
                          className="flex items-center gap-1.5"
                        >
                          <CommentIcon />
                          {commentCounts[post.id] ?? 0}
                        </span>
                      </div>
                      <Link
                        href={`/posts/${post.slug}`}
                        className="font-medium text-zinc-900 hover:underline dark:text-white"
                      >
                        Read more →
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => loadPage(page + 1)}
                disabled={GET_POSTS.state.isPending}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                {GET_POSTS.state.isPending ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </div>
        <aside className="sticky top-6 hidden w-72 shrink-0 lg:block">
          <MostLiked />
        </aside>
      </div>
    </main>
  );
}
