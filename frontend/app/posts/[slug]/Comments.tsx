"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { type FormEvent, useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import {
  loadAuthorNames,
  loginUrlFor,
  type Names,
} from "../../_components/authorNames";

type Comment = Entity<"comments">;

const COMMENT_MAX = 1000;

type CommentsProps = {
  postId: string;
  onCountChange?: (count: number) => void; 
};

export function Comments({ postId, onCountChange }: CommentsProps) {
  const store = useAuthGuardStore();
  const pathname = usePathname(); // to come back here after login
  const { GET_COMMENTS, ADD_COMMENT, DELETE_COMMENT, GET_PROFILES } =
    useApiActions();

  const [comments, setComments] = useState<Comment[]>();
  const [names, setNames] = useState<Names>({});
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const userId = store.user?.id;

  function loadComments() {
    GET_COMMENTS.start({
      payload: {
        filters: [{ field: "post_id", operator: "eq", value: postId }],
        sort: [{ field: "created_at", direction: "asc" }],
        limit: 100,
      },
      onAfterHandle: (response) => setComments(response.data?.items ?? []),
      onErrorHandle: () => setComments([]),
    });
  }

  useEffect(() => {
    loadComments();
  }, [postId]);

  useEffect(() => {
    if (comments) onCountChange?.(comments.length);
  }, [comments]);

  useEffect(() => {
    if (!userId || !comments) return;
    loadAuthorNames(
      GET_PROFILES,
      comments.map((c) => c.userId),
      setNames,
    );
  }, [comments, userId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = text.trim();
    if (!content) {
      setError("Write something first.");
      return;
    }
    setError(undefined);
    ADD_COMMENT.start({
      payload: { postId, content },
      onAfterHandle: () => {
        setText("");
        loadComments();
      },
      onErrorHandle: () => setError("Could not post your comment."),
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Delete this comment?")) return;
    DELETE_COMMENT.start({
      payload: { id },
      onAfterHandle: () =>
        setComments((list) => list?.filter((c) => c.id !== id)),
    });
  }

  return (
    <section
      id="comments"
      className="scroll-mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="mb-4 text-lg font-semibold">
        Comments{comments ? ` (${comments.length})` : ""}
      </h2>

      {comments === undefined ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-zinc-500">No comments yet.</p>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {comments.map((comment) => (
            <li key={comment.id} className="py-3">
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                <span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {comment.userId === userId
                      ? "You"
                      : (names[comment.userId] ?? "Member")}
                  </span>
                  {" · "}
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
                {comment.userId === userId && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    className="hover:text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-1 whitespace-pre-line wrap-break-word text-sm">
                {comment.content}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {userId ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Add a comment
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={COMMENT_MAX}
                rows={3}
                placeholder="Share your thoughts…"
                className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-red-600">{error}</span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-500">
                  {text.length}/{COMMENT_MAX}
                </span>
                <button
                  type="submit"
                  disabled={ADD_COMMENT.state.isPending}
                  className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {ADD_COMMENT.state.isPending ? "Posting…" : "Comment"}
                </button>
              </div>
            </div>
          </form>
        ) : (
          store.isLoginChecked && (
            <p className="text-sm text-zinc-500">
              <Link
                href={loginUrlFor(pathname)}
                className="font-medium text-zinc-900 underline dark:text-white"
              >
                Log in
              </Link>{" "}
              to join the conversation.
            </p>
          )
        )}
      </div>
    </section>
  );
}
