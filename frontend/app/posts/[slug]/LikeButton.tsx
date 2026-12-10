"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import { useApiActions } from "@/lib/api/hook";
import { loginUrlFor } from "../../_components/authorNames";
import { HeartIcon } from "../../_components/Icons";

export function LikeButton({ postId }: { postId: string }) {
  const router = useRouter();
  const store = useAuthGuardStore();
  const pathname = usePathname(); // to come back here after login
  const { GET_LIKES, ADD_LIKE, DELETE_LIKE } = useApiActions();

  const [count, setCount] = useState<number>();

  const [myLikeId, setMyLikeId] = useState<string>();
  const userId = store.user?.id;

  useEffect(() => {
    GET_LIKES.start({
      payload: {
        filters: [{ field: "post_id", operator: "eq", value: postId }],
        limit: 1,
      },
      onAfterHandle: (response) =>
        setCount(response.data?.meta?.totalItems ?? 0),
    });
  }, [postId]);

  useEffect(() => {
    setMyLikeId(undefined);
    if (!userId) return;
    GET_LIKES.start({
      payload: {
        filters: [
          { field: "post_id", operator: "eq", value: postId },
          { field: "user_id", operator: "eq", value: userId },
        ],
        limit: 1,
      },
      onAfterHandle: (response) => setMyLikeId(response.data?.items?.[0]?.id),
    });
  }, [postId, userId]);

  function toggle() {
    if (!userId) {
      router.push(loginUrlFor(pathname));
      return;
    }
    if (myLikeId) {
      DELETE_LIKE.start({
        payload: { id: myLikeId },
        onAfterHandle: () => {
          setMyLikeId(undefined);
          setCount((c) => Math.max(0, (c ?? 1) - 1));
        },
      });
    } else {
      ADD_LIKE.start({
        payload: { postId },
        onAfterHandle: (response) => {
          setMyLikeId((response.data as { id?: string } | undefined)?.id);
          setCount((c) => (c ?? 0) + 1);
        },
      });
    }
  }

  const liked = Boolean(myLikeId);
  const isPending = ADD_LIKE.state.isPending || DELETE_LIKE.state.isPending;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={liked}
      className={`flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50 ${
        liked
          ? "border-red-300 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
          : "border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      }`}
    >
      <HeartIcon filled={liked} />
      {liked ? "Liked" : "Like"}
      <span className="text-zinc-500">· {count ?? "…"}</span>
    </button>
  );
}
