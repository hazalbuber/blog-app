"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { PostForm, type PostValues } from "../../_components/PostForm";

type Post = Entity<"posts">;


export default function EditPost() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const store = useAuthGuardStore();
  const { GET_POST_BY_ID, PATCH_POST } = useApiActions();

  const [post, setPost] = useState<Post | null>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    setError(undefined);
    GET_POST_BY_ID.start({
      payload: { id },
      onAfterHandle: (response) => setPost((response.data as Post) ?? null),
      onErrorHandle: () => setPost(null),
    });
  }, [id]);

  function handleSubmit(values: PostValues) {
    setError(undefined);
    PATCH_POST.start({
      payload: { id, ...values },
      onAfterHandle: () => router.push("/stories"),
      onErrorHandle: () => {
        setError("Could not save your post. Please try again.");
      },
    });
  }

  let body: React.ReactNode;
  if (post === undefined || !store.user) {
    body = <p className="text-center text-sm text-zinc-500">Loading…</p>;
  } else if (post === null) {
    body = <p className="text-center text-sm text-zinc-500">Post not found.</p>;
  } else if (post.userId !== store.user.id) {
    body = (
      <p className="text-center text-sm text-zinc-500">
        You can only edit your own posts.
      </p>
    );
  } else {
    body = (
      <PostForm
        // A new key after each save (updatedAt changes) refills the form.
        key={`${post.id}-${post.updatedAt}`}
        initialValues={{ title: post.title, content: post.content }}
        submitText={PATCH_POST.state.isPending ? "Saving…" : "Save"}
        isPending={PATCH_POST.state.isPending}
        onCancel={() => router.back()}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Edit blog post
          </h1>
          <Link
            href="/stories"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            ← My posts
          </Link>
        </div>

        {error && (
          <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        {body}
      </div>
    </main>
  );
}
