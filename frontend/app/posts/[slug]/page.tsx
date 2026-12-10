"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { loadAuthorNames, type Names } from "../../_components/authorNames";
import { CommentIcon } from "../../_components/Icons";
import { Comments } from "./Comments";
import { LikeButton } from "./LikeButton";
import { RecommendedPosts } from "./RecommendedPosts";

type Post = Entity<"posts">;

export default function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const store = useAuthGuardStore();
  const { GET_POSTS, GET_PROFILES } = useApiActions();

  const [post, setPost] = useState<Post | null>();
  const [names, setNames] = useState<Names>({});
  const [commentCount, setCommentCount] = useState<number>();
  const userId = store.user?.id;

  useEffect(() => {
    GET_POSTS.start({
      payload: {
        filters: [{ field: "slug", operator: "eq", value: slug }],
        limit: 1,
      },
      onAfterHandle: (response) => setPost(response.data?.items?.[0] ?? null),
      onErrorHandle: () => setPost(null),
    });
  }, [slug]);

  useEffect(() => {
    if (post && userId) loadAuthorNames(GET_PROFILES, [post.userId], setNames);
  }, [post, userId]);

  if (post === undefined) {
    return <p className="p-8 text-center text-sm text-zinc-500">Loading…</p>;
  }
  if (post === null) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8">
        <p className="text-zinc-500">Post not found.</p>
        <Link href="/" className="text-sm underline">
          Back to all posts
        </Link>
      </main>
    );
  }

  const isOwner = post.userId === userId;
  const author = isOwner ? "You" : names[post.userId];

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm lg:col-start-1 dark:border-zinc-800 dark:bg-zinc-900">
          <Link
            href="/"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            ← All posts
          </Link>

          {post.coverImage && (
            // biome-ignore lint/performance/noImgElement: served by the backend CDN (/cdn rewrite) with its own caching; next/image optimization not needed
            <img
              src={`/cdn/${post.coverImage}`}
              alt={post.title}
              className="mt-4 aspect-video w-full rounded-xl object-cover"
            />
          )}
          <h1 className="mt-6 text-3xl font-semibold tracking-tight wrap-break-word">
            {post.title}
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            {author && <>By {author} · </>}
            {new Date(post.createdAt).toLocaleDateString()}
            {post.updatedAt !== post.createdAt && " · edited"}
          </p>

          <div className="mt-6 flex items-center gap-3 border-y border-zinc-200 py-3 dark:border-zinc-800">
            <LikeButton postId={post.id} />
            <a
              href="#comments"
              className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <CommentIcon className="h-5 w-5" />
              {commentCount ?? "…"}
            </a>
          </div>

          <div className="mt-6 whitespace-pre-line wrap-break-word leading-7 text-zinc-800 dark:text-zinc-200">
            {post.content}
          </div>
        </article>

        <aside className="flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex flex-col gap-6 lg:sticky lg:top-6">
            <RecommendedPosts currentPostId={post.id} />
          </div>
        </aside>

        <div className="lg:col-start-1">
          <Comments postId={post.id} onCountChange={setCommentCount} />
        </div>
      </div>
    </main>
  );
}
