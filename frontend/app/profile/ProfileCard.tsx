"use client";

import { useRouter } from "next/navigation";
import {
  ProfileHeader,
  type ProfileInfo,
  type UserInfo,
} from "nucleus-core-ts/fe";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { type FormEvent, useLayoutEffect, useState } from "react";
import { useApiActions } from "@/lib/api/hook";
import { checkNewPassword, errorText, passwordPolicy } from "./password";

type ProfileCardProps = {
  user: UserInfo;
  profile?: ProfileInfo;
  onSaved: () => void;
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-normal focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900";
const primaryButton =
  "rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200";
const secondaryButton =
  "rounded-md border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";


export function ProfileCard({ user, profile, onSaved }: ProfileCardProps) {
  const router = useRouter();
  const store = useAuthGuardStore();
  const { PATCH_PROFILE, PASSWORD_CHANGE } = useApiActions();

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string>();

  function clearPasswords() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  useLayoutEffect(() => {
    return () => {
      setIsEditing(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError(undefined);
    };
  }, []);

  function startEditing() {
    setFirstName(profile?.firstName ?? "");
    setLastName(profile?.lastName ?? "");
    clearPasswords();
    setError(undefined);
    setIsEditing(true);
  }

  function cancelEditing() {
    clearPasswords();
    setError(undefined);
    setIsEditing(false);
  }

  function changePassword() {
    PASSWORD_CHANGE.start({
      payload: { currentPassword, newPassword, confirmPassword },
      onAfterHandle: () => {

        store.reset();
        store.setLoginChecked(true);
        router.push("/login?passwordChanged=1");
      },
      onErrorHandle: (err) => {
        onSaved();
        setError(errorText(err, "Could not change your password."));
      },
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || confirmPassword,
    );
    const problem = wantsPasswordChange
      ? (!currentPassword && "Enter your current password.") ||
        checkNewPassword(newPassword) ||
        (newPassword !== confirmPassword && "New passwords do not match.") ||
        (newPassword === currentPassword &&
          "New password must be different from the current one.") ||
        undefined
      : undefined;
    setError(problem);
    if (problem) return;

    const nameChanged =
      profile !== undefined &&
      (firstName.trim() !== (profile.firstName ?? "") ||
        lastName.trim() !== (profile.lastName ?? ""));

    if (!nameChanged && !wantsPasswordChange) {
      setIsEditing(false);
      return;
    }

    if (nameChanged && profile) {
      PATCH_PROFILE.start({
        payload: {
          id: profile.id,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        },
        onAfterHandle: () => {
          if (wantsPasswordChange) {
            changePassword();
          } else {
            setIsEditing(false);
            onSaved();
          }
        },
        onErrorHandle: (err) =>
          setError(errorText(err, "Could not save your name.")),
      });
    } else {
      changePassword();
    }
  }

  const isSaving =
    PATCH_PROFILE.state.isPending || PASSWORD_CHANGE.state.isPending;

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <ProfileHeader user={user} profile={profile} />

      {!profile ? (
        <p className="mt-2 text-center text-sm text-zinc-500">
          This account has no profile yet.
        </p>
      ) : !isEditing ? (
        <div className="mt-2 flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-zinc-500">First name</dt>
            <dd className="font-medium">{profile.firstName || "—"}</dd>
            <dt className="text-zinc-500">Last name</dt>
            <dd className="font-medium">{profile.lastName || "—"}</dd>
          </dl>
          <button
            type="button"
            onClick={startEditing}
            className={`self-end ${secondaryButton}`}
          >
            Edit
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            First name
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={100}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Last name
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={100}
              className={inputClass}
            />
          </label>

          <fieldset className="flex flex-col gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <legend className="sr-only">Change password</legend>
            <p className="text-sm font-semibold">
              Change password{" "}
              <span className="font-normal text-zinc-500">
                (leave empty to keep it)
              </span>
            </p>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Current password
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
              <span className="text-xs font-normal text-zinc-500">
                At least {passwordPolicy.minLength} characters, with upper and
                lower case letters and a number.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </label>
          </fieldset>

          {error && <output className="text-sm text-red-600">{error}</output>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelEditing}
              disabled={isSaving}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className={primaryButton}>
              {isSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
