"use client";

import type { ProfileInfo, UserInfo } from "nucleus-core-ts/fe";
import {
  type MeResponseData,
  useAuthGuardStore,
} from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import { useApiActions } from "@/lib/api/hook";
import { ProfileCard } from "./ProfileCard";

 
export default function Profile() {
  const { ME } = useApiActions();
  const store = useAuthGuardStore();

  const [user, setUser] = useState<UserInfo>();
  const [profile, setProfile] = useState<ProfileInfo>();
  const [toast, setToast] = useState<{ ok: boolean; text: string }>();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function loadProfile() {
    ME.start({
      payload: undefined,
      onAfterHandle: (response) => {
        const data = response.data;
        if (!data) return;
        store.hydrate(data as unknown as MeResponseData);
        setUser(data.user as UserInfo);
        const p = data.profile as ProfileInfo | null | undefined;
        if (p) setProfile(p);
      },
    });
  }

  useEffect(() => {
    loadProfile();
  }, []);

  if (!user) {
    return <p className="p-8 text-center">Loading…</p>;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <ProfileCard
        user={user}
        profile={profile}
        onSaved={() => {
          loadProfile();
          setToast({ ok: true, text: "Profile saved." });
        }}
      />

      {toast && (
        <output
          className={`fixed top-18 right-4 z-50 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${toast.ok ? "bg-green-600" : "bg-red-600"}`}
        >
          {toast.text}
        </output>
      )}
    </main>
  );
}
