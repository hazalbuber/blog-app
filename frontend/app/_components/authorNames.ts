import type { useApiActions } from "@/lib/api/hook";

type GetProfiles = ReturnType<typeof useApiActions>["GET_PROFILES"];
export type Names = Record<string, string>;

export function loadAuthorNames(
  getProfiles: GetProfiles,
  userIds: string[],
  onNames: (names: Names) => void,
) {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return;
  getProfiles.start({
    payload: {
      filters: [{ field: "user_id", operator: "in", value: ids }],
      limit: ids.length,
    },
    onAfterHandle: (response) => {
      const names: Names = {};
      for (const profile of response.data?.items ?? []) {
        const name = [profile.firstName, profile.lastName]
          .filter(Boolean)
          .join(" ");
        if (name) names[profile.userId] = name;
      }
      onNames(names);
    },
  });
}

export function loginUrlFor(path: string) {
  return `/login?next=${encodeURIComponent(path)}`;
}
