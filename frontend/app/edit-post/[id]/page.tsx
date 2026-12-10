"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { CoverImagePicker } from "../../_components/CoverImagePicker";
import { PostForm, type PostValues } from "../../_components/PostForm";
import { uploadCover } from "../../_components/uploadCover";

type Post = Entity<"posts">;

export default function EditPost() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const store = useAuthGuardStore();
  const { GET_POST_BY_ID, PATCH_POST, ADD_FILE } = useApiActions();

  const [post, setPost] = useState<Post | null>();
  const [error, setError] = useState<string>();
  const [coverFile, setCoverFile] = useState<File>(); // newly chosen cover
  const [removeCover, setRemoveCover] = useState(false); // saved cover removed

  useEffect(() => {
    setError(undefined);
    GET_POST_BY_ID.start({
      payload: { id },
      onAfterHandle: (response) => setPost((response.data as Post) ?? null),
      onErrorHandle: () => setPost(null),
    });
  }, [id]);

  // coverImage: undefined = leave as is, null = remove, string = new file id
  function savePost(values: PostValues, coverImage?: string | null) {
    PATCH_POST.start({
      payload: {
        id,
        ...values,
        ...(coverImage !== undefined && { coverImage }),
      },
      onAfterHandle: () => router.push("/stories"),
      onErrorHandle: () => {
        setError("Could not save your post. Please try again.");
      },
    });
  }

  function handleSubmit(values: PostValues) {
    setError(undefined);
    if (coverFile) {
      uploadCover(
        ADD_FILE,
        coverFile,
        (fileId) => savePost(values, fileId),
        () => setError("Could not upload the cover image. Please try again."),
      );
    } else if (removeCover) {
      savePost(values, null);
    } else {
      savePost(values);
    }
  }

  const isSaving = ADD_FILE.state.isPending || PATCH_POST.state.isPending;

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
    const savedCoverUrl =
      post.coverImage && !removeCover ? `/cdn/${post.coverImage}` : undefined;
    body = (
      <>
        <CoverImagePicker
          file={coverFile}
          currentUrl={savedCoverUrl}
          disabled={isSaving}
          onSelect={(file) => {
            setError(undefined);
            setCoverFile(file);
          }}
          onRemove={() => {
            // Drop a newly chosen file first; otherwise mark the saved one for removal.
            if (coverFile) setCoverFile(undefined);
            else setRemoveCover(true);
          }}
          onError={setError}
        />
        <PostForm
          // A new key after each save (updatedAt changes) refills the form.
          key={`${post.id}-${post.updatedAt}`}
          initialValues={{ title: post.title, content: post.content }}
          submitText={isSaving ? "Saving…" : "Save"}
          isPending={isSaving}
          onCancel={() => router.back()}
          onSubmit={handleSubmit}
        />
      </>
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
