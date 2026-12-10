"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, ChartIcon, HomeIcon, UserIcon } from "./Icons";

const HIDDEN_PATHS = ["/login", "/register"];

export function SideBar() {
  const pathname = usePathname();

  if (HIDDEN_PATHS.includes(pathname)) {
    return null;
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-56 shrink-0 self-start overflow-y-auto md:block border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <nav>
        <ul className="flex flex-col gap-1 text-sm">
          <li>
            <Link
              href="/"
              className="flex items-center gap-3 rounded-md px-3 py-2 font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <HomeIcon className="h-4 w-4" />
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-md px-3 py-2 font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <UserIcon className="h-4 w-4" />
              Profile
            </Link>
          </li>
          <li>
            <Link
              href="/stories"
              className="flex items-center gap-3 rounded-md px-3 py-2 font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <BookIcon className="h-4 w-4" />
              Stories
            </Link>
          </li>
          <li>
            <Link
              href="/stats"
              className="flex items-center gap-3 rounded-md px-3 py-2 font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <ChartIcon className="h-4 w-4" />
              Stats
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
