"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  type MeResponseData,
  useAuthGuardStore,
} from "nucleus-core-ts/fe/auth";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";

export function Header() {
  const { ME, LOGOUT } = useApiActions();
  const store = useAuthGuardStore();
  const router = useRouter();

  useEffect(() => {
    if (store.isLoginChecked || store.isLoading) return;

    store.setLoading(true);
    ME.start({
      payload: undefined,
      onAfterHandle: (response) => {
        if (response.data) {
          store.hydrate(response.data as MeResponseData);
        }
        store.setLoginChecked(true);
        store.setLoading(false);
      },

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
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Blog
          </Link>
          <SearchBox />
        </div>

        <div className="flex items-center gap-4 text-sm">
          {store.user ? (
            <>
              <Link
                href="/new-post"
                className="whitespace-nowrap rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Create blog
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
                  className="whitespace-nowrap rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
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

type Post = Entity<"posts">;

const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;
const SUGGESTION_LIMIT = 5;

function SearchBox() {
  const { GET_POSTS } = useApiActions();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = pathname === "/" ? (searchParams.get("q") ?? "") : "";
  const [text, setText] = useState(currentQuery);
  const [suggestions, setSuggestions] = useState<Post[]>();
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setText(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, currentQuery]);

  useEffect(() => {
    const query = text.trim();
    if (query.length < MIN_CHARS) {
      setSuggestions(undefined);
      return;
    }

    let ignore = false;
    const timer = setTimeout(() => {
      GET_POSTS.start({
        payload: {
          filters: [{ field: "title", operator: "ilike", value: `%${query}%` }],
          sort: [{ field: "created_at", direction: "desc" }],
          limit: SUGGESTION_LIMIT,
        },
        onAfterHandle: (response) => {
          if (!ignore) setSuggestions(response.data?.items ?? []);
        },
      });
    }, DEBOUNCE_MS);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [text]);

  // close on a click outside the box or on Escape
  useEffect(() => {
    if (!isOpen) return;

    function handleClick(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setIsOpen(false);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsOpen(false);
    const query = text.trim();
    router.push(query ? `/?q=${encodeURIComponent(query)}` : "/");
  }

  const showList = isOpen && text.trim().length >= MIN_CHARS;
  const rowClass =
    "block w-full truncate px-4 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800";

  return (
    <form ref={boxRef} onSubmit={handleSubmit} className="relative min-w-0">
      <input
        type="search"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder="Search…"
        aria-label="Search"
        className="w-36 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm focus:border-zinc-500 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-900"
      />

      {showList && (
        <div className="absolute left-0 z-20 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          {suggestions === undefined ? (
            <p className="px-4 py-2 text-sm text-zinc-500">Searching…</p>
          ) : suggestions.length === 0 ? (
            <p className="px-4 py-2 text-sm text-zinc-500">No matches</p>
          ) : (
            <ul>
              {suggestions.map((post) => (
                <li key={post.id}>
                  <Link href={`/posts/${post.slug}`} className={rowClass}>
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="submit"
            className={`${rowClass} border-t border-zinc-200 font-medium dark:border-zinc-800`}
          >
            See all results
          </button>
        </div>
      )}
    </form>
  );
}

type UserMenuProps = {
  name: string;
  onLogout: () => void;
  isLoggingOut: boolean;
};

function UserMenu({ name, onLogout, isLoggingOut }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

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
        <span className="max-w-32 truncate">{name}</span>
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
          <Link href="/" role="menuitem" className={itemClass}>
            Home
          </Link>
          <Link href="/profile" role="menuitem" className={itemClass}>
            Profile
          </Link>
          <Link href="/stories" role="menuitem" className={itemClass}>
            Stories
          </Link>
          <Link href="/stats" role="menuitem" className={itemClass}>
            Stats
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
