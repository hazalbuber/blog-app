"use client";

import { useRouter } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useState } from "react";
import { useApiActions } from "@/lib/api/hook";
import { CoverImagePicker } from "../_components/CoverImagePicker";
import { PostForm, type PostValues } from "../_components/PostForm";
import { makeSlug } from "../_components/slug";
import { uploadCover } from "../_components/uploadCover";

export default function WritePost() {
  const router = useRouter();
  const store = useAuthGuardStore();
  const { ADD_POST, ADD_FILE } = useApiActions();
  const [error, setError] = useState<string>();
  const [formVersion, setFormVersion] = useState(0);
  const [coverFile, setCoverFile] = useState<File>();

  function createPost(values: PostValues, coverImage?: string) {
    ADD_POST.start({
      payload: {
        ...values,
        slug: makeSlug(values.title),
        ...(coverImage && { coverImage }),
      },
      onAfterHandle: (response) => {
        setFormVersion((v) => v + 1);
        setCoverFile(undefined);
        const slug = (response.data as { slug?: string } | undefined)?.slug;
        router.push(slug ? `/posts/${slug}` : "/stories");
      },
      onErrorHandle: () => {
        setError("Could not publish your post. Please try again.");
      },
    });
  }

  function handleSubmit(values: PostValues) {
    setError(undefined);
    if (!coverFile) {
      createPost(values);
      return;
    }
    uploadCover(
      ADD_FILE,
      coverFile,
      (fileId) => createPost(values, fileId),
      () => setError("Could not upload the cover image. Please try again."),
    );
  }

  const isPublishing = ADD_FILE.state.isPending || ADD_POST.state.isPending;

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">
          Create a blog post
        </h1>

        {error && (
          <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        <CoverImagePicker
          file={coverFile}
          disabled={isPublishing}
          onSelect={(file) => {
            setError(undefined);
            setCoverFile(file);
          }}
          onRemove={() => setCoverFile(undefined)}
          onError={setError}
        />

        <PostForm
          key={`${store.user?.id ?? "anonymous"}-${formVersion}`}
          submitText={isPublishing ? "Publishing…" : "Publish"}
          isPending={isPublishing}
          onCancel={() => router.back()}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
