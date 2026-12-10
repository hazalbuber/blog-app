"use client";

import Link from "next/link";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";

type Post = Entity<"posts">;
type Like = Entity<"likes">;
type Tab = "mine" | "liked";

export default function Stories() {
  const { GET_POSTS, GET_LIKES, DELETE_POST } = useApiActions();
  const userId = useAuthGuardStore((s) => s.user?.id);

  const [tab, setTab] = useState<Tab>("mine");
  const [myPosts, setMyPosts] = useState<Post[]>();
  const [likedPosts, setLikedPosts] = useState<Post[]>();
  const [deletingId, setDeletingId] = useState<string>();

  function loadMyPosts(id: string) {
    GET_POSTS.start({
      payload: {
        filters: [{ field: "user_id", operator: "eq", value: id }],
        sort: [{ field: "created_at", direction: "desc" }],
        limit: 100,
      },
      onAfterHandle: (response) => setMyPosts(response.data?.items ?? []),
      onErrorHandle: () => setMyPosts([]),
    });
  }

  function loadLikedPosts(id: string) {
    GET_LIKES.start({
      payload: {
        filters: [{ field: "user_id", operator: "eq", value: id }],
        sort: [{ field: "created_at", direction: "desc" }],
        limit: 100,
      },
      onAfterHandle: (response) => {
        const likes: Like[] = response.data?.items ?? [];
        const postIds = likes.map((like) => like.postId);
        if (postIds.length === 0) {
          setLikedPosts([]);
          return;
        }
        GET_POSTS.start({
          payload: {
            filters: [{ field: "id", operator: "in", value: postIds }],
            limit: postIds.length,
          },
          onAfterHandle: (postsResponse) => {
            const posts: Post[] = postsResponse.data?.items ?? [];
            const byId = new Map(posts.map((post) => [post.id, post]));
            
            setLikedPosts(
              postIds
                .map((postId) => byId.get(postId))
                .filter((post): post is Post => post !== undefined),
            );
          },
          onErrorHandle: () => setLikedPosts([]),
        });
      },
      onErrorHandle: () => setLikedPosts([]),
    });
  }

  function handleDelete(post: Post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) {
      return;
    }
    setDeletingId(post.id);
    DELETE_POST.start({
      payload: { id: post.id },
      onAfterHandle: () => {
        setMyPosts((list) => list?.filter((p) => p.id !== post.id));
        setLikedPosts((list) => list?.filter((p) => p.id !== post.id));
        setDeletingId(undefined);
      },
      onErrorHandle: () => setDeletingId(undefined),
    });
  }

  useEffect(() => {
    if (!userId) return;
    loadMyPosts(userId);
    loadLikedPosts(userId);
  }, [userId]);

  const posts = tab === "mine" ? myPosts : likedPosts;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Stories</h1>
        <Link
          href="/new-post"
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
        >
          + Create blog
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
        <TabButton active={tab === "mine"} onClick={() => setTab("mine")}>
          My posts{myPosts ? ` (${myPosts.length})` : ""}
        </TabButton>
        <TabButton active={tab === "liked"} onClick={() => setTab("liked")}>
          Liked{likedPosts ? ` (${likedPosts.length})` : ""}
        </TabButton>
      </div>

      {posts === undefined ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {tab === "mine"
            ? "You haven't published any posts yet."
            : "You haven't liked any posts yet."}
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {posts.map((post) => (
            <li key={post.id} className="py-4">
              <div className="flex items-start justify-between gap-4">
                <Link
                  href={`/posts/${post.slug}`}
                  className="font-medium hover:underline"
                >
                  {post.title}
                </Link>
                {tab === "mine" && (
                  <div className="flex shrink-0 gap-3 text-sm">
                    <Link
                      href={`/edit-post/${post.id}`}
                      className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      disabled={deletingId === post.id}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50 dark:text-red-400 dark:hover:text-red-300"
                    >
                      {deletingId === post.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                {new Date(post.createdAt).toLocaleDateString()}
                {post.updatedAt !== post.createdAt && " · edited"}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                {post.content}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
        active
          ? "border-zinc-900 text-zinc-900 dark:border-white dark:text-white"
          : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
