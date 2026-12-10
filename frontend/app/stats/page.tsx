"use client";

import Link from "next/link";
import { useAuthGuardStore } from "nucleus-core-ts/fe/auth";
import { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Entity } from "@/lib/api/endpoints";
import { useApiActions } from "@/lib/api/hook";
import { HeartIcon } from "../_components/Icons";

const DAYS = 30;

// A DayCount represents the number of likes received on a given day.
type DayCount = { key: string; label: string; likes: number };
type Post = Entity<"posts">;
type CountRow = { value: string; count: number };
type PostLikes = { post: Post; likes: number };

// dayKey returns a string key for a given date, in the format "YYYY-MM-DD".
function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// rangeStart returns the date that is DAYS-1 days before today, at midnight.
function rangeStart(): Date {
  const today = new Date();
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - (DAYS - 1),
  );
}

// emptyDays returns an array of DayCount objects for the last DAYS days, with 0 likes.
function emptyDays(): DayCount[] {
  const start = rangeStart();
  const days: DayCount[] = [];
  for (let i = 0; i < DAYS; i++) {
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + i,
    );
    days.push({
      key: dayKey(date),
      label: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      likes: 0,
    });
  }
  return days;
}

export default function Stats() {
  const { GET_POSTS, GET_LIKES } = useApiActions();
  const userId = useAuthGuardStore((s) => s.user?.id);
  const [days, setDays] = useState<DayCount[]>();
  const [postLikes, setPostLikes] = useState<PostLikes[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setError(false);

    GET_POSTS.start({
      payload: {
        filters: [{ field: "user_id", operator: "eq", value: userId }],
        limit: 100,
      },
      onAfterHandle: (response) => {
        const posts = response.data?.items ?? [];
        const postIds = posts.map((post) => post.id);
        if (postIds.length === 0) {
          setDays(emptyDays());
          setPostLikes([]);
          return;
        }

        GET_LIKES.start({
          payload: {
            filters: [
              { field: "post_id", operator: "in", value: postIds },
              {
                field: "created_at",
                operator: "gte",
                value: rangeStart().toISOString(),
              },
            ],
            limit: 1000,
          },
          onAfterHandle: (likesResponse) => {
            const result = emptyDays();
            for (const like of likesResponse.data?.items ?? []) {
              const key = dayKey(new Date(like.createdAt));
              const day = result.find((d) => d.key === key);
              if (day) day.likes += 1;
            }
            setDays(result);

            // Now get the total likes per post, so we can show the most liked posts.
            GET_LIKES.start({
              payload: {
                groupBy: "post_id",
                filters: [{ field: "post_id", operator: "in", value: postIds }],
                limit: postIds.length,
              },
              onAfterHandle: (countResponse) => {
                const rows =
                  (countResponse.data?.items as CountRow[] | undefined) ?? [];
                const list = posts.map((post) => ({
                  post,
                  likes: Number(
                    rows.find((row) => row.value === post.id)?.count ?? 0,
                  ),
                }));
                list.sort((a, b) => b.likes - a.likes);
                setPostLikes(list);
              },
              onErrorHandle: () => setError(true),
            });
          },
          onErrorHandle: () => setError(true),
        });
      },
      onErrorHandle: () => setError(true),
    });
  }, [userId]);

  const total = days?.reduce((sum, day) => sum + day.likes, 0) ?? 0;

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <div className="w-full max-w-4xl">
        <h1 className="mb-1 text-3xl font-semibold tracking-tight">Stats</h1>
        <p className="mb-6 text-sm text-zinc-500">
          Likes on your posts in the last {DAYS} days
        </p>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {error ? (
            <p className="text-sm text-red-600">Could not load stats.</p>
          ) : days === undefined ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : (
            <>
              <p className="mb-4 text-2xl font-semibold">
                {total}{" "}
                <span className="text-sm font-normal text-zinc-500">likes</span>
              </p>
              <div className="h-64 text-zinc-900 dark:text-zinc-100 [&_svg]:outline-none">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={days}>
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={20}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickLine={false}
                      axisLine={false}
                      width={30}
                    />
                    <Tooltip
                      cursor={{ stroke: "#52525b", strokeWidth: 1 }}
                      contentStyle={{
                        backgroundColor: "#18181b",
                        border: "1px solid #3f3f46",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#a1a1aa" }}
                      itemStyle={{ color: "#fafafa" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="likes"
                      name="Likes"
                      stroke="currentColor"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Your posts
          </h2>
          {postLikes === undefined ? (
            <p className="text-sm text-zinc-500">Loading…</p>
          ) : postLikes.length === 0 ? (
            <p className="text-sm text-zinc-500">You have no posts yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {postLikes.map(({ post, likes }) => (
                <li
                  key={post.id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <Link
                    href={`/posts/${post.slug}`}
                    className="min-w-0 truncate font-medium hover:underline"
                  >
                    {post.title}
                  </Link>
                  <span className="flex shrink-0 items-center gap-1.5 text-zinc-500">
                    <HeartIcon />
                    {likes}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
