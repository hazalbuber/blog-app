"use client";

import { type ChangeEvent, useEffect, useId, useState } from "react";

export const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const COVER_MAX_BYTES = 5 * 1024 * 1024;

type CoverImagePickerProps = {
  file?: File; // newly chosen file, not uploaded yet
  currentUrl?: string; // already saved cover (edit page only)
  disabled?: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
  onError: (message: string) => void;
};

export function CoverImagePicker({
  file,
  currentUrl,
  disabled,
  onSelect,
  onRemove,
  onError,
}: CoverImagePickerProps) {
  const inputId = useId();
  const [filePreview, setFilePreview] = useState<string>();

  useEffect(() => {
    if (!file) {
      setFilePreview(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    if (!COVER_TYPES.includes(chosen.type)) {
      onError("Cover image must be a JPG, PNG or WebP file.");
      return;
    }
    if (chosen.size > COVER_MAX_BYTES) {
      onError("Cover image must be smaller than 5 MB.");
      return;
    }
    onSelect(chosen);
  }

  const preview = filePreview ?? currentUrl;

  return (
    <div className="mb-6">
      <span className="mb-1.5 block text-sm font-medium">Cover image</span>
      {/* One hidden input; both the "Change" button and the empty drop area open it */}
      <input
        id={inputId}
        type="file"
        accept={COVER_TYPES.join(",")}
        onChange={handleChange}
        disabled={disabled}
        className="hidden"
      />
      {preview ? (
        <div className="relative">
          {/* biome-ignore lint/performance/noImgElement: blob: preview or backend CDN URL, not optimized by next/image */}
          <img
            src={preview}
            alt="Cover preview"
            className="aspect-video w-full rounded-xl object-cover"
          />
          <div className="absolute top-3 right-3 flex gap-2">
            <label
              htmlFor={inputId}
              className={`cursor-pointer rounded-md bg-black/60 px-3 py-1 text-sm text-white hover:bg-black/80 ${disabled ? "pointer-events-none opacity-50" : ""}`}
            >
              Change
            </label>
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="rounded-md bg-black/60 px-3 py-1 text-sm text-white hover:bg-black/80 disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex aspect-video w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 text-sm text-zinc-500 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          <span className="font-medium">Click to add a cover image</span>
          <span className="mt-1 text-xs">JPG, PNG or WebP · max 5 MB</span>
        </label>
      )}
    </div>
  );
}
