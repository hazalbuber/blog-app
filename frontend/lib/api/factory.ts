"use server";

import { cookies, headers } from "next/headers";
import {
  type CookieStore,
  createServerFactory,
  type HeadersStore,
} from "nucleus-core-ts/client";
import { type AllEndpoints, endpoints } from "./endpoints";

async function getCookieStore(): Promise<CookieStore> {
  const cookieStore = await cookies();
  return {
    get: (name) => cookieStore.get(name),
    set: (name, value, options) =>
      cookieStore.set(name, value, options as never),
    delete: (name) => cookieStore.delete(name),
  };
}

async function getHeadersStore(): Promise<HeadersStore> {
  const headersList = await headers();

  return {
    get: (name) => headersList.get(name),
    forEach: (cb) => headersList.forEach(cb),
  };
}

export const apiFactory = createServerFactory<AllEndpoints>(
  endpoints,
  {
    baseUrl: process.env.API_BASE_URL || "http://localhost:4000",
    tokenNames: {
      accessToken: "access_token",
      refreshToken: "refresh_token",
      sessionToken: "session_token",
    },
    debug: false,
  },
  getCookieStore,
  getHeadersStore,
);
