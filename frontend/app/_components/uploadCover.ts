import type { useApiActions } from "@/lib/api/hook";

type AddFileAction = ReturnType<typeof useApiActions>["ADD_FILE"];

// Uploads a cover image and returns the new file id through onDone.
export function uploadCover(
  addFile: AddFileAction,
  file: File,
  onDone: (fileId: string) => void,
  onFail: () => void,
) {
  const formData = new FormData();
  formData.append("files", file);
  addFile.start({
    payload: formData,
    onAfterHandle: (response) => {
      const data = response.data as { id?: string } | { id?: string }[];
      const fileId = Array.isArray(data) ? data[0]?.id : data?.id;
      if (fileId) onDone(fileId);
      else onFail();
    },
    onErrorHandle: () => onFail(),
  });
}
