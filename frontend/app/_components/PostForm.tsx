"use client";

import {
  FormBuilder,
  type FormFieldRenderProps,
  type NucleusColumn,
} from "nucleus-core-ts/fe";
import { config } from "@/lib/api/config";

export type PostValues = { title: string; content: string };

const postColumns = (
  config.entities.find((e) => e.table_name === "posts")
    ?.columns as unknown as NucleusColumn[]
).filter((column) => column.name === "title" || column.name === "content");

const CONTENT_MAX = 20000;

function ContentTextarea({
  value,
  onChange,
  error,
  disabled,
}: FormFieldRenderProps<unknown>) {
  const text = typeof value === "string" ? value : "";
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      Content
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        maxLength={CONTENT_MAX}
        rows={12}
        placeholder="Write your post…"
        className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
      />
      <span className="flex justify-between text-xs font-normal">
        <span className="text-red-600">{error}</span>
        <span className="text-zinc-500">
          {text.length}/{CONTENT_MAX}
        </span>
      </span>
    </label>
  );
}

type PostFormProps = {
  initialValues?: PostValues;
  submitText: string;
  isPending: boolean;
  onSubmit: (values: PostValues) => void;
  onCancel: () => void;
};

export function PostForm({
  initialValues,
  submitText,
  isPending,
  onSubmit,
  onCancel,
}: PostFormProps) {
  return (
    <FormBuilder<PostValues>
      columns={postColumns}
      mode={initialValues ? "edit" : "add"}
      initialValues={initialValues}
      fieldConfigs={{
        title: { label: "Title", placeholder: "A clear, short title" },
        content: { render: ContentTextarea },
      }}
      labelPlacement="above"
      submitText={submitText}
      loading={isPending}
      onCancel={onCancel}
      onSubmit={(values) =>
        onSubmit({ title: values.title.trim(), content: values.content.trim() })
      }
    />
  );
}
