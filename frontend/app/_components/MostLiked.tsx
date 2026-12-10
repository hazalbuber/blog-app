"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { HeartIcon } from "./Icons";

type Post = Entity<"posts">;
type CountRow = { value: string; count: number };
type RankedPost = { post: Post; likes: number };

const TOP_COUNT = 3;

export function MostLiked() {
  const { GET_LIKES, GET_POSTS } = useApiActions();
  const [ranked, setRanked] = useState<RankedPost[]>();

  useEffect(() => {
    GET_LIKES.start({
      payload: { groupBy: "post_id", limit: TOP_COUNT },
      onAfterHandle: (response) => {
        const rows = (response.data?.items as CountRow[] | undefined) ?? [];
        if (rows.length === 0) {
          setRanked([]);
          return;
        }
        GET_POSTS.start({
          payload: {
            filters: [
              {
                field: "id",
                operator: "in",
                value: rows.map((row) => row.value),
              },
            ],
            limit: rows.length,
          },
          onAfterHandle: (postsResponse) => {
            const posts = postsResponse.data?.items ?? [];
            const result: RankedPost[] = [];
            for (const row of rows) {
              const post = posts.find((p) => p.id === row.value);
              if (post) result.push({ post, likes: Number(row.count) });
            }
            setRanked(result);
          },
        });
      },
    });
  }, []);

  if (ranked?.length === 0) return null;

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Most liked
      </h2>
      {ranked === undefined ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {ranked.map(({ post, likes }, index) => (
            <li key={post.id} className="flex items-start gap-3 text-sm">
              <span className="w-4 shrink-0 font-semibold text-zinc-400">
                {index + 1}
              </span>
              <Link
                href={`/posts/${post.slug}`}
                className="min-w-0 flex-1 font-medium wrap-break-word hover:underline"
              >
                {post.title}
              </Link>
              <span className="flex shrink-0 items-center gap-1 text-zinc-500">
                <HeartIcon className="h-3.5 w-3.5" />
                {likes}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
