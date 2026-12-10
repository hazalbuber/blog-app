"use client";

import { useRouter } from "next/navigation";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { type ChangeEvent, useEffect, useState } from "react";
import { useApiActions } from "@/lib/api/hook";
import { PostForm, type PostValues } from "../_components/PostForm";
import { makeSlug } from "../_components/slug";

const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
const COVER_MAX_BYTES = 5 * 1024 * 1024;

export default function WritePost() {
  const router = useRouter();
  const store = useAuthGuardStore();
  const { ADD_POST, ADD_FILE } = useApiActions();
  const [error, setError] = useState<string>();
  const [formVersion, setFormVersion] = useState(0);
  const [coverFile, setCoverFile] = useState<File>();
  const [coverPreview, setCoverPreview] = useState<string>();

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!COVER_TYPES.includes(file.type)) {
      setError("Cover image must be a JPG, PNG or WebP file.");
      return;
    }
    if (file.size > COVER_MAX_BYTES) {
      setError("Cover image must be smaller than 5 MB.");
      return;
    }
    setError(undefined);
    setCoverFile(file);
  }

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

    const formData = new FormData();
    formData.append("files", coverFile);
    ADD_FILE.start({
      payload: formData,
      onAfterHandle: (response) => {
        const data = response.data as { id?: string } | { id?: string }[];
        const fileId = Array.isArray(data) ? data[0]?.id : data?.id;
        if (!fileId) {
          setError("Could not upload the cover image. Please try again.");
          return;
        }
        createPost(values, fileId);
      },
      onErrorHandle: () => {
        setError("Could not upload the cover image. Please try again.");
      },
    });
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

        <div className="mb-6">
          <span className="mb-1.5 block text-sm font-medium">Cover image</span>
          {coverPreview ? (
            <div className="relative">
              {/* biome-ignore lint/performance/noImgElement: blob: preview URL, cannot be optimized by next/image */}
              <img
                src={coverPreview}
                alt="Cover preview"
                className="aspect-video w-full rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => setCoverFile(undefined)}
                disabled={isPublishing}
                className="absolute top-3 right-3 rounded-md bg-black/60 px-3 py-1 text-sm text-white hover:bg-black/80 disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ) : (
            <label className="flex aspect-video w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 text-sm text-zinc-500 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
              <span className="font-medium">Click to add a cover image</span>
              <span className="mt-1 text-xs">JPG, PNG or WebP · max 5 MB</span>
              <input
                type="file"
                accept={COVER_TYPES.join(",")}
                onChange={handleCoverChange}
                disabled={isPublishing}
                className="hidden"
              />
            </label>
          )}
        </div>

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
