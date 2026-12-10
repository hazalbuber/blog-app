"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { HeartIcon } from "../../_components/Icons";

type Post = Entity<"posts">;
type CountRow = { value: string; count: number };

const HOW_MANY = 5;

export function RecommendedPosts({ currentPostId }: { currentPostId: string }) {
  const { GET_LIKES, GET_POSTS } = useApiActions();
  const [items, setItems] = useState<{ post: Post; likes: number }[]>();

  useEffect(() => {
    GET_LIKES.start({
      payload: { groupBy: "post_id", limit: HOW_MANY + 1 },
      onAfterHandle: (likesResponse) => {
        const rows = (
          (likesResponse.data?.items ?? []) as unknown as CountRow[]
        ).filter((row) => row.value !== currentPostId);
        const likeCount = new Map(
          rows.map((row) => [row.value, Number(row.count)]),
        );

        GET_POSTS.start({
          payload: {
            sort: [{ field: "created_at", direction: "desc" }],
            limit: HOW_MANY * 3,
          },
          onAfterHandle: (latestResponse) => {
            const latest = latestResponse.data?.items ?? [];
            const likedIds = rows.map((row) => row.value);
            if (likedIds.length === 0) {
              setItems(pick([], latest));
              return;
            }
            GET_POSTS.start({
              payload: {
                filters: [{ field: "id", operator: "in", value: likedIds }],
                limit: likedIds.length,
              },
              onAfterHandle: (likedResponse) => {
                const byId = new Map(
                  (likedResponse.data?.items ?? []).map((p) => [p.id, p]),
                );
                // Keep the like-count order from the groupBy result.
                const liked = likedIds
                  .map((id) => byId.get(id))
                  .filter((p): p is Post => Boolean(p));
                setItems(pick(liked, latest));
              },
            });
          },
        });

        function pick(liked: Post[], latest: Post[]) {
          const chosen = [...liked];
          for (const post of latest) {
            if (chosen.length >= HOW_MANY) break;
            if (
              post.id !== currentPostId &&
              !chosen.some((p) => p.id === post.id)
            )
              chosen.push(post);
          }
          return chosen
            .slice(0, HOW_MANY)
            .map((post) => ({ post, likes: likeCount.get(post.id) ?? 0 }));
        }
      },
    });
  }, [currentPostId]);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Recommended
      </h2>
      {items === undefined ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-zinc-500">No other posts yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map(({ post, likes }) => (
            <li key={post.id}>
              <Link
                href={`/posts/${post.slug}`}
                className="line-clamp-2 text-sm font-medium hover:underline"
              >
                {post.title}
              </Link>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                <HeartIcon className="h-3.5 w-3.5" />
                {likes}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
