"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type MeResponseData,
  useAuthGuardStore,
} from "nucleus-core-ts/fe/auth";
import { useEffect, useRef, useState } from "react";
import { useApiActions } from "@/lib/api/hook";

// Top navigation bar on every page.
// It shares Nucleus's auth store with LoginChecker. LoginChecker only loads the
// user on protected pages, so the header loads it once on public pages too.
// "Once" matters: /auth/me is rate limited (10 requests per minute).
export function Header() {
  const { ME, LOGOUT } = useApiActions();
  const store = useAuthGuardStore();
  const router = useRouter();

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run only when the check is reset
  useEffect(() => {
    if (store.isLoginChecked || store.isLoading) return;

    store.setLoading(true);
    ME.start({
      payload: undefined,
      onAfterHandle: (response) => {
        if (response.data) {
          store.hydrate(response.data as unknown as MeResponseData);
        }
        store.setLoginChecked(true);
        store.setLoading(false);
      },
      // Not signed in (401): remember that we checked, show Log in / Sign up.
      onErrorHandle: () => {
        store.setLoginChecked(true);
        store.setLoading(false);
      },
    });
  }, [store.isLoginChecked]);

  function handleLogout() {
    LOGOUT.start({
      payload: undefined,
      onAfterHandle: () => {
        store.reset();
        store.setLoginChecked(true);
        router.push("/");
        router.refresh();
      },
    });
  }

  const displayName =
    [store.profile?.firstName, store.profile?.lastName]
      .filter(Boolean)
      .join(" ") || store.user?.email;

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <nav className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Blog
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {store.user ? (
            <>
              <Link
                href="/write"
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Write
              </Link>
              <UserMenu
                name={displayName ?? "Account"}
                onLogout={handleLogout}
                isLoggingOut={LOGOUT.state.isPending}
              />
            </>
          ) : (
            store.isLoginChecked && (
              <>
                <Link
                  href="/login"
                  className="text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Sign up
                </Link>
              </>
            )
          )}
        </div>
      </nav>
    </header>
  );
}

type UserMenuProps = {
  name: string;
  onLogout: () => void;
  isLoggingOut: boolean;
};

// The signed-in user's name with a menu button (three lines).
// The menu holds "Profile" and "Log out"; it closes on outside click,
// on Escape and after navigating.
function UserMenu({ name, onLogout, isLoggingOut }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: close whenever the page changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const itemClass =
    "block w-full px-4 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-200 dark:hover:bg-zinc-800";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        <span>{name}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 w-44 overflow-hidden rounded-md border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Link href="/profile" role="menuitem" className={itemClass}>
            Profile
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            disabled={isLoggingOut}
            className={itemClass}
          >
            {isLoggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
